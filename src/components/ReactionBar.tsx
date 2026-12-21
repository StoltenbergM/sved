"use client";

import { useOptimistic, useTransition } from "react";
import { toggleReaction } from "@/app/actions/entries";

type Reaction = { emoji: string; count: number; mine: boolean; names: string[] };

export function ReactionBar({ entryId, reactions }: { entryId: string; reactions: Reaction[] }) {
  const [, startTransition] = useTransition();
  const [optimistic, toggle] = useOptimistic(reactions, (state, emoji: string) =>
    state.map((r) =>
      r.emoji === emoji ? { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) } : r,
    ),
  );

  return (
    <div className="flex gap-1.5">
      {optimistic.map((r) => (
        <button
          key={r.emoji}
          type="button"
          title={r.names.join(", ")}
          onClick={() =>
            startTransition(async () => {
              toggle(r.emoji);
              await toggleReaction(entryId, r.emoji);
            })
          }
          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm transition active:scale-95 ${
            r.mine ? "border-gold/60 bg-gold/15" : "border-line bg-bg"
          } ${r.count === 0 && !r.mine ? "opacity-60" : ""}`}
        >
          <span>{r.emoji}</span>
          {r.count > 0 && <span className="text-xs text-mute">{r.count}</span>}
        </button>
      ))}
    </div>
  );
}
