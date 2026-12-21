import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Feed } from "@/components/Feed";
import { requireTeamUser } from "@/lib/auth";
import { cols } from "@/lib/db";
import { currentMonth, monthEnd, monthName, monthStart } from "@/lib/dates";
import { getFeed, getUserPoints, loadScoreData, teamName } from "@/lib/stats";
import { ChangePasswordForm, RenameTeamForm } from "./ProfileForms";

export default async function ProfilePage() {
  const user = await requireTeamUser();
  const month = currentMonth();
  const { teams } = await cols();
  const [team, monthPts, allPts, feed, data] = await Promise.all([
    teams.findOne({ _id: user.teamId }),
    getUserPoints(user._id, monthStart(month), monthEnd(month)),
    getUserPoints(user._id),
    getFeed(user._id, { userId: user._id, limit: 50 }),
    loadScoreData(),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gold">{user.name}</h1>
        {user.isAdmin && (
          <Link href="/admin" className="btn-ghost btn-sm">⚙️ Admin</Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="text-xs text-mute capitalize">{monthName(month)}</p>
          <p className="font-display text-3xl font-bold text-gold">{monthPts}</p>
        </div>
        <div className="card">
          <p className="text-xs text-mute">I alt</p>
          <p className="font-display text-3xl font-bold">{allPts}</p>
        </div>
      </div>

      {team && (
        <div className="card flex flex-col gap-3">
          <h2 className="h2">Dit hold: {teamName(team, data.usersById)}</h2>
          {team.memberIds.length < 2 ? (
            <div className="rounded-xl bg-bg p-3 text-center">
              <p className="text-sm text-mute">Giv denne kode til din makker:</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-[0.3em] text-gold">{team.inviteCode}</p>
              <p className="mt-1 text-xs text-mute">Makkeren opretter en profil og vælger “Hop på holdet”.</p>
            </div>
          ) : (
            <p className="text-sm text-mute">Holdkode: <span className="font-mono text-ink">{team.inviteCode}</span> (holdet er fuldt)</p>
          )}
          <RenameTeamForm current={team.name ?? ""} />
        </div>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="h2">Din træning</h2>
        <Feed
          items={feed}
          viewerId={user._id.toHexString()}
          viewerIsAdmin={user.isAdmin}
          showTeam={false}
          emptyText="Du har ikke logget noget endnu."
        />
      </section>

      <details className="card">
        <summary className="cursor-pointer font-semibold">Skift adgangskode</summary>
        <div className="mt-3">
          <ChangePasswordForm />
        </div>
      </details>

      <form action={logout}>
        <button className="btn-ghost w-full">Log ud</button>
      </form>
    </div>
  );
}
