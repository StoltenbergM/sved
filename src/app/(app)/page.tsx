import Link from "next/link";
import { ObjectId } from "mongodb";
import { Brand } from "@/components/Brand";
import { Feed } from "@/components/Feed";
import { GoalCard } from "@/components/GoalCard";
import { requireTeamUser } from "@/lib/auth";
import { cols } from "@/lib/db";
import { currentMonth, monthName } from "@/lib/dates";
import { getFeed, getLeaderboard, getTeamGoals } from "@/lib/stats";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const user = await requireTeamUser();
  const { nyt } = await searchParams;
  const month = currentMonth();

  const [board, goals, feed] = await Promise.all([
    getLeaderboard(month),
    getTeamGoals(user.teamId),
    getFeed(user._id, { limit: 30 }),
  ]);
  const mine = board.find((r) => r.teamId === user.teamId.toHexString());
  const activeGoals = goals.filter((g) => g.status === "aktiv");

  let justLogged: { points: number; rawPoints: number; name: string } | null = null;
  if (typeof nyt === "string" && ObjectId.isValid(nyt)) {
    const { entries } = await cols();
    const e = await entries.findOne({ _id: new ObjectId(nyt), userId: user._id });
    if (e) justLogged = { points: e.points, rawPoints: e.rawPoints, name: e.activityName };
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="pt-2">
        <Brand />
      </div>

      {justLogged && (
        <div className="card border-gold/50 bg-gold/10 text-center">
          <p className="font-display text-2xl font-bold text-gold">+{justLogged.points} point</p>
          <p className="text-sm text-mute">
            for {justLogged.name.toLowerCase()}
            {justLogged.points < justLogged.rawPoints && ` (dagsloftet tog ${justLogged.rawPoints - justLogged.points})`}
          </p>
        </div>
      )}

      {mine && (
        <Link href="/rangliste" className="card block">
          <p className="text-sm text-mute">{mine.name} · {monthName(month)}</p>
          <div className="mt-1 flex items-end justify-between">
            <p className="font-display text-5xl font-bold text-gold">
              {mine.monthPoints}
              <span className="ml-1 text-lg text-mute">pt</span>
            </p>
            <div className="text-right">
              <p className="font-display text-2xl font-bold">#{mine.rank}</p>
              <p className="text-xs text-mute">af {board.length} hold</p>
            </div>
          </div>
          <div className="mt-3 flex gap-4 border-t border-line pt-3 text-sm">
            {mine.members.map((m) => (
              <span key={m.id}>
                {m.name} <span className="text-gold">{m.monthPoints}</span>
              </span>
            ))}
            {mine.memberCount < 2 && <span className="text-mute">Mangler makker</span>}
            <span className="ml-auto text-mute">I alt {mine.allTimePoints}</span>
          </div>
        </Link>
      )}

      {activeGoals.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="h2">Holdets mål</h2>
          {activeGoals.map((g) => (
            <GoalCard key={g.id} goal={g} />
          ))}
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="h2">Seneste træning</h2>
        <Feed items={feed} viewerId={user._id.toHexString()} viewerIsAdmin={user.isAdmin} />
      </section>
    </div>
  );
}
