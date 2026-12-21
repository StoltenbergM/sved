"use client";

import { useActionState, useState } from "react";
import { logEntry } from "@/app/actions/entries";
import { FormMessage, SubmitButton } from "@/components/ui";
import { calcRawPoints, INTENSITIES, INTENSITY_LABELS, ruleLabel, unitLabel } from "@/lib/scoring";
import type { ActivityTypeDTO, Intensity, ScoringSettingsDTO } from "@/lib/types";

export function LogForm({
  types,
  settings,
  today,
  todayPoints,
}: {
  types: ActivityTypeDTO[];
  settings: ScoringSettingsDTO;
  today: string;
  todayPoints: number;
}) {
  const [state, action] = useActionState(logEntry, undefined);
  const [typeId, setTypeId] = useState(types[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [intensity, setIntensity] = useState<Intensity>("moderat");
  const [date, setDate] = useState(today);

  const type = types.find((t) => t.id === typeId);
  const parsed = Number(amount.replace(",", "."));
  const preview = type ? calcRawPoints(type, parsed, intensity, settings.intensity) : 0;
  const capLeft = settings.dailyCap > 0 && date === today ? Math.max(0, settings.dailyCap - todayPoints) : null;
  const capped = capLeft !== null && preview > capLeft;

  if (!types.length) {
    return <p className="card text-mute">Der er ingen aktiviteter endnu. En admin kan oprette dem under Profil → Admin.</p>;
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="activityTypeId" value={typeId} />

      <div className="grid grid-cols-2 gap-2">
        {types.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTypeId(t.id)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left transition ${
              t.id === typeId ? "border-gold bg-gold/10" : "border-line bg-card"
            }`}
          >
            <span className="text-2xl">{t.emoji}</span>
            <span className="min-w-0">
              <span className="block text-sm leading-tight font-semibold">{t.name}</span>
              <span className="block text-xs text-mute">{ruleLabel(t.unit, t.pointsPerUnit)}</span>
            </span>
          </button>
        ))}
      </div>

      {type && (
        <div className="card flex flex-col gap-4">
          <div>
            <label className="label" htmlFor="amount">
              {type.unit === "km" ? "Distance" : type.unit === "min" ? "Varighed" : "Antal gange"}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="amount"
                name="amount"
                className="input text-2xl font-semibold"
                inputMode="decimal"
                placeholder={type.unit === "km" ? "5" : type.unit === "min" ? "30" : "1"}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
              />
              <span className="w-14 text-mute">{unitLabel(type.unit)}</span>
            </div>
          </div>

          {type.intensityEnabled && (
            <div>
              <span className="label">Intensitet</span>
              <input type="hidden" name="intensity" value={intensity} />
              <div className="grid grid-cols-3 gap-2">
                {INTENSITIES.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIntensity(i)}
                    className={`rounded-xl border px-2 py-2 text-sm transition ${
                      i === intensity ? "border-gold bg-gold/10 font-semibold text-gold" : "border-line text-mute"
                    }`}
                  >
                    {INTENSITY_LABELS[i]}
                    <span className="block text-xs opacity-70">×{settings.intensity[i].toLocaleString("da-DK")}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="date">Dato</label>
              <input id="date" name="date" type="date" className="input" value={date} max={today} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="note">Note (valgfri)</label>
              <input id="note" name="note" className="input" maxLength={200} placeholder="Fx intervaller" />
            </div>
          </div>

          <div className="flex items-baseline justify-between rounded-xl bg-bg px-4 py-3">
            <span className="text-mute">Du får</span>
            <span className="font-display text-3xl font-bold text-gold">
              {capped ? capLeft : preview} <span className="text-base">pt</span>
            </span>
          </div>
          {capped && (
            <p className="-mt-2 text-sm text-ember">
              Dagsloftet er {settings.dailyCap} point, så du får kun {capLeft} af de {preview} point i dag.
            </p>
          )}

          <FormMessage state={state} />
          <SubmitButton pendingText="Logger…">Log træning</SubmitButton>
        </div>
      )}
    </form>
  );
}
