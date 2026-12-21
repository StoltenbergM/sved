import Link from "next/link";
import { setAdmin } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { cols } from "@/lib/db";
import { getSettings } from "@/lib/points";
import { pointsPerHour, ruleLabel } from "@/lib/scoring";
import { loadScoreData, teamName } from "@/lib/stats";
import { ActivityTypeForm, ResetPasswordForm, SettingsForm } from "./AdminForms";

export default async function AdminPage() {
  const me = await requireAdmin();
  const { activityTypes, users } = await cols();
  const [types, settings, allUsers, data] = await Promise.all([
    activityTypes.find().sort({ sortOrder: 1, name: 1 }).toArray(),
    getSettings(),
    users.find().sort({ name: 1 }).toArray(),
    loadScoreData(),
  ]);
  const teamsById = new Map(data.teams.map((t) => [t._id.toHexString(), t]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gold">Admin</h1>
        <Link href="/profil" className="text-sm text-mute">← Profil</Link>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="h2">Aktiviteter</h2>
        <p className="text-sm text-mute">
          <b>Gem</b> gælder kun nye registreringer. <b>Gem og genberegn</b> regner også alle gamle registreringer af den type om.
          “pt/time” er et overslag, så I kan holde aktiviteterne fair i forhold til hinanden.
        </p>
        {types.map((t) => (
          <details key={t._id.toHexString()} className={`card p-0 ${t.active ? "" : "opacity-60"}`}>
            <summary className="flex cursor-pointer items-center gap-3 p-3">
              <span className="text-2xl">{t.emoji}</span>
              <span className="flex-1">
                <span className="block font-semibold">
                  {t.name} {!t.active && <span className="text-xs text-mute">(skjult)</span>}
                </span>
                <span className="block text-xs text-mute">
                  {ruleLabel(t.unit, t.pointsPerUnit)}
                  {t.intensityEnabled && " · intensitet"}
                  {pointsPerHour(t, settings.intensity) && ` · ${pointsPerHour(t, settings.intensity)}`}
                </span>
              </span>
              <span className="text-mute">✎</span>
            </summary>
            <div className="border-t border-line p-3">
              <ActivityTypeForm
                type={{
                  id: t._id.toHexString(),
                  name: t.name,
                  emoji: t.emoji,
                  unit: t.unit,
                  pointsPerUnit: t.pointsPerUnit,
                  intensityEnabled: t.intensityEnabled,
                  typicalKmh: t.typicalKmh,
                  active: t.active,
                  sortOrder: t.sortOrder,
                }}
              />
            </div>
          </details>
        ))}
        <details className="card p-0">
          <summary className="cursor-pointer p-3 font-semibold text-gold">+ Ny aktivitet</summary>
          <div className="border-t border-line p-3">
            <ActivityTypeForm type={null} nextSortOrder={(types.at(-1)?.sortOrder ?? 0) + 1} />
          </div>
        </details>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="h2">Regler</h2>
        <div className="card">
          <SettingsForm
            settings={{
              dailyCap: settings.dailyCap,
              intensity: settings.intensity,
              jointBonusEnabled: settings.jointBonusEnabled,
              jointBonusPoints: settings.jointBonusPoints,
            }}
          />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="h2">Brugere</h2>
        <ul className="flex flex-col gap-2">
          {allUsers.map((u) => {
            const team = u.teamId ? teamsById.get(u.teamId.toHexString()) : undefined;
            const isMe = u._id.equals(me._id);
            return (
              <li key={u._id.toHexString()} className="card flex flex-col gap-2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {u.name} {u.isAdmin && <span className="text-xs text-gold">admin</span>}
                    </p>
                    <p className="truncate text-xs text-mute">
                      {u.email} · {team ? teamName(team, data.usersById) : "intet hold"}
                    </p>
                  </div>
                  {!isMe && (
                    <form action={setAdmin}>
                      <input type="hidden" name="userId" value={u._id.toHexString()} />
                      <input type="hidden" name="makeAdmin" value={u.isAdmin ? "0" : "1"} />
                      <button className="btn-ghost btn-sm shrink-0">{u.isAdmin ? "Fjern admin" : "Gør til admin"}</button>
                    </form>
                  )}
                </div>
                {!isMe && <ResetPasswordForm userId={u._id.toHexString()} />}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
