import type { GoalView } from "@/lib/stats";
import { formatDay } from "@/lib/dates";

const STATUS_STYLE: Record<GoalView["status"], string> = {
  aktiv: "text-gold",
  kommende: "text-mute",
  nået: "text-leaf",
  udløbet: "text-ember",
};

export function GoalCard({ goal, children }: { goal: GoalView; children?: React.ReactNode }) {
  const pct = Math.min(100, Math.round((goal.points / Math.max(1, goal.targetPoints)) * 100));
  const reached = goal.status === "nået";
  return (
    <div className="card flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{goal.title}</p>
          <p className="text-xs text-mute">
            {formatDay(goal.startDate)} – {formatDay(goal.endDate)}
            {goal.status === "aktiv" && ` · ${goal.daysLeft} ${goal.daysLeft === 1 ? "dag" : "dage"} tilbage`}
          </p>
        </div>
        <span className={`text-xs font-semibold uppercase tracking-wide ${STATUS_STYLE[goal.status]}`}>
          {reached ? "Nået 🎉" : goal.status}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-bg">
        <div
          className={`h-full rounded-full ${reached ? "bg-leaf" : "bg-gradient-to-r from-gold-dim to-gold"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-sm">
        <span>
          <span className="font-semibold text-gold">{goal.points}</span>
          <span className="text-mute"> / {goal.targetPoints} pt</span>
        </span>
        <span className="text-mute">{pct}%</span>
      </div>
      {children}
    </div>
  );
}
