import { requireTeamUser } from "@/lib/auth";
import { cols } from "@/lib/db";
import { getSettings } from "@/lib/points";
import { todayStr } from "@/lib/dates";
import type { ActivityTypeDTO } from "@/lib/types";
import { LogForm } from "./LogForm";

export default async function LogPage() {
  const user = await requireTeamUser();
  const { activityTypes, entries } = await cols();
  const [types, settings] = await Promise.all([
    activityTypes.find({ active: true }).sort({ sortOrder: 1, name: 1 }).toArray(),
    getSettings(),
  ]);
  const today = todayStr();
  const [todayTotal] = await entries
    .aggregate<{ total: number }>([
      { $match: { userId: user._id, date: today } },
      { $group: { _id: null, total: { $sum: "$points" } } },
    ])
    .toArray();

  const dto: ActivityTypeDTO[] = types.map((t) => ({
    id: t._id.toHexString(),
    name: t.name,
    emoji: t.emoji,
    unit: t.unit,
    pointsPerUnit: t.pointsPerUnit,
    intensityEnabled: t.intensityEnabled,
    typicalKmh: t.typicalKmh,
    active: t.active,
  }));

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-2xl font-bold text-gold">Log træning</h1>
      <LogForm
        types={dto}
        settings={{ dailyCap: settings.dailyCap, intensity: settings.intensity }}
        today={today}
        todayPoints={todayTotal?.total ?? 0}
      />
    </div>
  );
}
