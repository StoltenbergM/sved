import Link from "next/link";
import { requireTeamUser } from "@/lib/auth";
import { currentMonth, isValidMonth, monthLabel, shiftMonth } from "@/lib/dates";
import { getLeaderboard } from "@/lib/stats";

const MEDALS = ["🥇", "🥈", "🥉"];

export default async function LeaderboardPage({ searchParams }: PageProps<"/rangliste">) {
  const user = await requireTeamUser();
  const { m } = await searchParams;
  const now = currentMonth();
  const month = typeof m === "string" && isValidMonth(m) && m <= now ? m : now;
  const board = await getLeaderboard(month);
  const myTeam = user.teamId.toHexString();

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-2xl font-bold text-gold">Rangliste</h1>

      <div className="flex items-center justify-between">
        <Link href={`/rangliste?m=${shiftMonth(month, -1)}`} className="btn-ghost btn-sm" aria-label="Forrige måned">←</Link>
        <p className="font-semibold capitalize">{monthLabel(month)}</p>
        {month < now ? (
          <Link href={`/rangliste?m=${shiftMonth(month, 1)}`} className="btn-ghost btn-sm" aria-label="Næste måned">→</Link>
        ) : (
          <span className="btn-ghost btn-sm invisible">→</span>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line">
        <div className="grid grid-cols-[2.5rem_1fr_4.5rem_4.5rem] gap-2 bg-card2 px-3 py-2 text-xs uppercase tracking-wide text-mute">
          <span>#</span>
          <span>Hold</span>
          <span className="text-right">Måned</span>
          <span className="text-right">I alt</span>
        </div>
        {board.length === 0 && <p className="bg-card p-4 text-center text-sm text-mute">Ingen hold endnu.</p>}
        {board.map((r) => (
          <div
            key={r.teamId}
            className={`grid grid-cols-[2.5rem_1fr_4.5rem_4.5rem] items-center gap-2 border-t border-line px-3 py-3 ${
              r.teamId === myTeam ? "bg-gold/10" : "bg-card"
            }`}
          >
            <span className="font-display text-lg font-bold">
              {r.monthPoints > 0 && r.rank <= 3 ? MEDALS[r.rank - 1] : r.rank}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{r.name}</p>
              <p className="truncate text-xs text-mute">
                {r.members.map((mm) => `${mm.name} ${mm.monthPoints}`).join(" · ")}
                {r.monthBonus > 0 && ` · bonus ${r.monthBonus}`}
                {r.memberCount < 2 && " · mangler makker"}
              </p>
            </div>
            <span className="text-right font-display text-xl font-bold text-gold">{r.monthPoints}</span>
            <span className="text-right text-mute">{r.allTimePoints}</span>
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-mute">Rangeret efter månedens point. “I alt” er alle point nogensinde.</p>
    </div>
  );
}
