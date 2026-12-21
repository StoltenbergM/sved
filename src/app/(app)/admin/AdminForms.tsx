"use client";

import { useActionState, useState } from "react";
import { resetPassword, saveActivityType, saveSettings } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/ui";
import type { Intensity, Unit } from "@/lib/types";

type TypeData = {
  id: string;
  name: string;
  emoji: string;
  unit: Unit;
  pointsPerUnit: number;
  intensityEnabled: boolean;
  typicalKmh: number | null;
  active: boolean;
  sortOrder: number;
};

export function ActivityTypeForm({ type, nextSortOrder = 99 }: { type: TypeData | null; nextSortOrder?: number }) {
  const [state, action] = useActionState(saveActivityType, undefined);
  const [unit, setUnit] = useState<Unit>(type?.unit ?? "min");
  const isNew = !type;

  return (
    <form action={action} className="flex flex-col gap-3">
      {type && <input type="hidden" name="typeId" value={type.id} />}
      <div className="grid grid-cols-[4rem_1fr] gap-2">
        <div>
          <label className="label">Ikon</label>
          <input className="input text-center text-xl" name="emoji" defaultValue={type?.emoji ?? "🏅"} maxLength={8} />
        </div>
        <div>
          <label className="label">Navn</label>
          <input className="input" name="name" defaultValue={type?.name ?? ""} maxLength={40} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Enhed</label>
          {isNew ? (
            <select className="input" name="unit" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
              <option value="min">Minutter</option>
              <option value="km">Kilometer</option>
              <option value="gang">Pr. gang</option>
            </select>
          ) : (
            <p className="input text-mute">{unit === "min" ? "Minutter" : unit === "km" ? "Kilometer" : "Pr. gang"}</p>
          )}
        </div>
        <div>
          <label className="label">Point pr. {unit === "gang" ? "gang" : unit}</label>
          <input className="input" name="pointsPerUnit" inputMode="decimal" defaultValue={type?.pointsPerUnit.toString().replace(".", ",") ?? "1"} required />
        </div>
      </div>
      {unit === "km" && (
        <div>
          <label className="label">Typisk tempo, km/t (kun til pt/time-overslaget)</label>
          <input className="input" name="typicalKmh" inputMode="decimal" defaultValue={type?.typicalKmh?.toString().replace(".", ",") ?? ""} />
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="intensityEnabled" defaultChecked={type?.intensityEnabled ?? false} className="h-5 w-5 accent-[#d8ad57]" />
          Vælg intensitet
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={type?.active ?? true} className="h-5 w-5 accent-[#d8ad57]" />
          Vises i appen
        </label>
      </div>
      <div>
        <label className="label">Rækkefølge</label>
        <input className="input" name="sortOrder" type="number" defaultValue={type?.sortOrder ?? nextSortOrder} />
      </div>
      <FormMessage state={state} />
      {isNew ? (
        <SubmitButton>Opret aktivitet</SubmitButton>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="submit" name="mode" value="save" className="btn">Gem</button>
          <button type="submit" name="mode" value="recalc" className="btn-ghost text-sm">Gem og genberegn historik</button>
        </div>
      )}
    </form>
  );
}

type SettingsData = {
  dailyCap: number;
  intensity: Record<Intensity, number>;
  jointBonusEnabled: boolean;
  jointBonusPoints: number;
};

const dk = (n: number) => n.toString().replace(".", ",");

export function SettingsForm({ settings }: { settings: SettingsData }) {
  const [state, action] = useActionState(saveSettings, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="dailyCap">Dagsloft pr. person (0 = intet loft)</label>
        <input className="input" id="dailyCap" name="dailyCap" type="number" min={0} defaultValue={settings.dailyCap} />
      </div>
      <div>
        <span className="label">Intensitet (gangefaktor)</span>
        <div className="grid grid-cols-3 gap-2">
          {(["let", "moderat", "haard"] as const).map((k) => (
            <div key={k}>
              <span className="mb-1 block text-xs text-mute">{k === "let" ? "Let" : k === "moderat" ? "Moderat" : "Hård"}</span>
              <input className="input" name={`intensity_${k}`} inputMode="decimal" defaultValue={dk(settings.intensity[k])} />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-line p-3">
        <label className="flex items-center gap-2 font-medium">
          <input type="checkbox" name="jointBonusEnabled" defaultChecked={settings.jointBonusEnabled} className="h-5 w-5 accent-[#d8ad57]" />
          Fælles-dag-bonus
        </label>
        <p className="mt-1 text-xs text-mute">Holdet får ekstra point for hver dag, hvor begge har trænet. Gælder altid hele historikken.</p>
        <div className="mt-2 flex items-center gap-2">
          <input className="input w-24" name="jointBonusPoints" type="number" min={0} defaultValue={settings.jointBonusPoints} />
          <span className="text-sm text-mute">point pr. fælles dag</span>
        </div>
      </div>
      <FormMessage state={state} />
      <div className="grid grid-cols-2 gap-2">
        <button type="submit" name="mode" value="save" className="btn">Gem</button>
        <button type="submit" name="mode" value="recalc" className="btn-ghost text-sm">Gem og genberegn historik</button>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, action] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="userId" value={userId} />
      {state ? (
        <FormMessage state={state} />
      ) : (
        <SubmitButton className="self-start text-xs text-mute underline-offset-4 hover:underline" pendingText="Nulstiller…">
          Nulstil adgangskode
        </SubmitButton>
      )}
    </form>
  );
}
