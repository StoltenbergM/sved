import { deleteEntry } from "@/app/actions/entries";
import { formatDay } from "@/lib/dates";
import { formatNumber, INTENSITY_LABELS, unitLabel } from "@/lib/scoring";
import type { FeedItem } from "@/lib/stats";
import { ReactionBar } from "./ReactionBar";

export function Feed({
  items,
  viewerId,
  viewerIsAdmin,
  showTeam = true,
  emptyText = "Ingen har logget noget endnu.",
}: {
  items: FeedItem[];
  viewerId: string;
  viewerIsAdmin: boolean;
  showTeam?: boolean;
  emptyText?: string;
}) {
  if (!items.length) return <p className="card text-center text-sm text-mute">{emptyText}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {items.map((it) => {
        const canDelete = it.userId === viewerId || viewerIsAdmin;
        const capped = it.points < it.rawPoints;
        return (
          <li key={it.id} className="card flex flex-col gap-2 p-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-2xl">{it.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="leading-snug">
                  <span className="font-semibold">{it.userName}</span>{" "}
                  <span className="text-mute">·</span> {it.activityName}{" "}
                  <span className="text-mute">
                    {formatNumber(it.amount)} {unitLabel(it.unit, it.amount)}
                    {it.intensity ? ` · ${INTENSITY_LABELS[it.intensity].toLowerCase()}` : ""}
                  </span>
                </p>
                <p className="text-xs text-mute">
                  {formatDay(it.date)}
                  {showTeam && it.teamName ? ` · ${it.teamName}` : ""}
                </p>
                {it.note && <p className="mt-1 text-sm text-ink/80">“{it.note}”</p>}
              </div>
              <div className="text-right">
                <p className="font-display text-lg font-bold text-gold">+{it.points}</p>
                {capped && <p className="text-[10px] text-ember">loft nået</p>}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <ReactionBar entryId={it.id} reactions={it.reactions} />
              {canDelete && (
                <form action={deleteEntry}>
                  <input type="hidden" name="entryId" value={it.id} />
                  <button className="px-2 py-1 text-xs text-mute hover:text-ember" aria-label="Slet registrering">
                    Slet
                  </button>
                </form>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
