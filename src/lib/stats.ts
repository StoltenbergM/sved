import "server-only";
import { cache } from "react";
import type { ObjectId } from "mongodb";
import { cols } from "./db";
import { getSettings } from "./points";
import { monthEnd, monthStart, todayStr } from "./dates";
import type { EntryDoc, GoalDoc, Intensity, SettingsDoc, TeamDoc, Unit, UserDoc } from "./types";

type ScoreEntry = Pick<EntryDoc, "teamId" | "userId" | "date" | "points">;

interface ScoreData {
  teams: TeamDoc[];
  usersById: Map<string, UserDoc>;
  entriesByTeam: Map<string, ScoreEntry[]>;
  settings: SettingsDoc;
}

/** Henter alt hvad der skal til for at regne point ud. Datamængden er lille (en vennegruppe), så vi regner i hukommelsen. */
export const loadScoreData = cache(async (): Promise<ScoreData> => {
  const c = await cols();
  const [teams, users, entries, settings] = await Promise.all([
    c.teams.find().toArray(),
    c.users.find().toArray(),
    c.entries
      .find({}, { projection: { teamId: 1, userId: 1, date: 1, points: 1 } })
      .toArray() as Promise<ScoreEntry[]>,
    getSettings(),
  ]);
  const usersById = new Map(users.map((u) => [u._id.toHexString(), u]));
  const entriesByTeam = new Map<string, ScoreEntry[]>();
  for (const e of entries) {
    const k = e.teamId.toHexString();
    const list = entriesByTeam.get(k);
    if (list) list.push(e);
    else entriesByTeam.set(k, [e]);
  }
  return { teams, usersById, entriesByTeam, settings };
});

export function teamName(team: TeamDoc, usersById: Map<string, UserDoc>): string {
  if (team.name) return team.name;
  const names = team.memberIds
    .map((id) => usersById.get(id.toHexString())?.name)
    .filter(Boolean) as string[];
  return names.length ? names.join(" & ") : "Tomt hold";
}

interface TeamScore {
  points: number;
  bonus: number;
  perMember: Map<string, number>;
}

function computeTeamScore(
  team: TeamDoc,
  entries: ScoreEntry[],
  settings: SettingsDoc,
  from?: string,
  to?: string,
): TeamScore {
  let points = 0;
  const perMember = new Map<string, number>();
  const datesByMember = new Map<string, Set<string>>();
  for (const e of entries) {
    if (from && e.date < from) continue;
    if (to && e.date > to) continue;
    points += e.points;
    const uid = e.userId.toHexString();
    perMember.set(uid, (perMember.get(uid) ?? 0) + e.points);
    let set = datesByMember.get(uid);
    if (!set) datesByMember.set(uid, (set = new Set()));
    set.add(e.date);
  }
  let bonus = 0;
  if (settings.jointBonusEnabled && settings.jointBonusPoints > 0 && team.memberIds.length === 2) {
    const [a, b] = team.memberIds.map((id) => datesByMember.get(id.toHexString()) ?? new Set<string>());
    for (const d of a) if (b.has(d)) bonus += settings.jointBonusPoints;
  }
  return { points: points + bonus, bonus, perMember };
}

export interface LeaderboardRow {
  teamId: string;
  name: string;
  rank: number;
  monthPoints: number;
  monthBonus: number;
  allTimePoints: number;
  members: { id: string; name: string; monthPoints: number }[];
  memberCount: number;
}

export async function getLeaderboard(month: string): Promise<LeaderboardRow[]> {
  const data = await loadScoreData();
  const from = monthStart(month);
  const to = monthEnd(month);
  const rows = data.teams.map((t) => {
    const entries = data.entriesByTeam.get(t._id.toHexString()) ?? [];
    const m = computeTeamScore(t, entries, data.settings, from, to);
    const all = computeTeamScore(t, entries, data.settings);
    return {
      teamId: t._id.toHexString(),
      name: teamName(t, data.usersById),
      rank: 0,
      monthPoints: m.points,
      monthBonus: m.bonus,
      allTimePoints: all.points,
      memberCount: t.memberIds.length,
      members: t.memberIds.map((id) => ({
        id: id.toHexString(),
        name: data.usersById.get(id.toHexString())?.name ?? "?",
        monthPoints: m.perMember.get(id.toHexString()) ?? 0,
      })),
    };
  });
  rows.sort((a, b) => b.monthPoints - a.monthPoints || b.allTimePoints - a.allTimePoints || a.name.localeCompare(b.name, "da"));
  let prev: number | null = null;
  rows.forEach((r, i) => {
    r.rank = prev === r.monthPoints ? rows[i - 1].rank : i + 1;
    prev = r.monthPoints;
  });
  return rows;
}

export async function getTeamPointsInRange(teamId: ObjectId, from?: string, to?: string) {
  const data = await loadScoreData();
  const team = data.teams.find((t) => t._id.equals(teamId));
  if (!team) return { points: 0, bonus: 0 };
  const s = computeTeamScore(team, data.entriesByTeam.get(teamId.toHexString()) ?? [], data.settings, from, to);
  return { points: s.points, bonus: s.bonus };
}

export interface GoalView {
  id: string;
  title: string;
  targetPoints: number;
  startDate: string;
  endDate: string;
  points: number;
  status: "aktiv" | "kommende" | "nået" | "udløbet";
  daysLeft: number;
}

export async function getTeamGoals(teamId: ObjectId): Promise<GoalView[]> {
  const { goals } = await cols();
  const list = await goals.find({ teamId }).sort({ endDate: -1 }).toArray();
  const today = todayStr();
  const views = await Promise.all(
    list.map(async (g: GoalDoc) => {
      const { points } = await getTeamPointsInRange(teamId, g.startDate, g.endDate);
      const reached = points >= g.targetPoints;
      let status: GoalView["status"];
      if (reached) status = "nået";
      else if (today > g.endDate) status = "udløbet";
      else if (today < g.startDate) status = "kommende";
      else status = "aktiv";
      const end = new Date(g.endDate + "T12:00:00Z").getTime();
      const now = new Date(today + "T12:00:00Z").getTime();
      return {
        id: g._id.toHexString(),
        title: g.title,
        targetPoints: g.targetPoints,
        startDate: g.startDate,
        endDate: g.endDate,
        points,
        status,
        daysLeft: Math.max(0, Math.round((end - now) / 86400000) + 1),
      };
    }),
  );
  const order = { aktiv: 0, kommende: 1, nået: 2, udløbet: 3 } as const;
  return views.sort((a, b) => order[a.status] - order[b.status] || a.endDate.localeCompare(b.endDate));
}

export interface FeedItem {
  id: string;
  userId: string;
  userName: string;
  teamName: string;
  emoji: string;
  activityName: string;
  amount: number;
  unit: Unit;
  intensity: Intensity | null;
  date: string;
  points: number;
  rawPoints: number;
  note: string;
  reactions: { emoji: string; count: number; mine: boolean; names: string[] }[];
}

export const REACTION_EMOJIS = ["💪", "🔥", "👏"] as const;

export async function getFeed(
  viewerId: ObjectId,
  opts: { userId?: ObjectId; limit?: number } = {},
): Promise<FeedItem[]> {
  const c = await cols();
  const data = await loadScoreData();
  const teamsById = new Map(data.teams.map((t) => [t._id.toHexString(), t]));
  const list = await c.entries
    .find(opts.userId ? { userId: opts.userId } : {})
    .sort({ createdAt: -1 })
    .limit(opts.limit ?? 30)
    .toArray();
  const me = viewerId.toHexString();
  return list.map((e) => {
    const team = teamsById.get(e.teamId.toHexString());
    return {
      id: e._id.toHexString(),
      userId: e.userId.toHexString(),
      userName: data.usersById.get(e.userId.toHexString())?.name ?? "?",
      teamName: team ? teamName(team, data.usersById) : "",
      emoji: e.emoji,
      activityName: e.activityName,
      amount: e.amount,
      unit: e.unit,
      intensity: e.intensity,
      date: e.date,
      points: e.points,
      rawPoints: e.rawPoints,
      note: e.note,
      reactions: REACTION_EMOJIS.map((emoji) => {
        const ids = e.reactions?.[emoji] ?? [];
        return {
          emoji,
          count: ids.length,
          mine: ids.includes(me),
          names: ids.map((id) => data.usersById.get(id)?.name ?? "?"),
        };
      }),
    };
  });
}

export async function getUserPoints(userId: ObjectId, from?: string, to?: string): Promise<number> {
  const { entries } = await cols();
  const match: Record<string, unknown> = { userId };
  if (from || to) match.date = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  const [r] = await entries
    .aggregate<{ total: number }>([{ $match: match }, { $group: { _id: null, total: { $sum: "$points" } } }])
    .toArray();
  return r?.total ?? 0;
}
