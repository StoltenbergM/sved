import { deleteGoal } from "@/app/actions/goals";
import { GoalCard } from "@/components/GoalCard";
import { requireTeamUser } from "@/lib/auth";
import { currentMonth, monthEnd, monthName, monthStart } from "@/lib/dates";
import { getTeamGoals } from "@/lib/stats";
import { GoalForm } from "./GoalForm";

export default async function GoalsPage() {
  const user = await requireTeamUser();
  const goals = await getTeamGoals(user.teamId);
  const month = currentMonth();

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-2xl font-bold text-gold">Holdets mål</h1>
      <p className="-mt-3 text-sm text-mute">Mål I når sammen. Alle jeres point i perioden tæller med.</p>

      {goals.length === 0 && <p className="card text-center text-sm text-mute">I har ingen mål endnu. Sæt jeres første herunder.</p>}
      {goals.map((g) => (
        <GoalCard key={g.id} goal={g}>
          <form action={deleteGoal} className="text-right">
            <input type="hidden" name="goalId" value={g.id} />
            <button className="text-xs text-mute hover:text-ember">Slet mål</button>
          </form>
        </GoalCard>
      ))}

      <div className="card">
        <h2 className="h2 mb-3">Nyt mål</h2>
        <GoalForm
          defaults={{
            title: `${monthName(month)[0].toUpperCase()}${monthName(month).slice(1)}-målet`,
            start: monthStart(month),
            end: monthEnd(month),
          }}
        />
      </div>
    </div>
  );
}
