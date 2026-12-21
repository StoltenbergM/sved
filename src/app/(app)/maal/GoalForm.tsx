"use client";

import { useActionState } from "react";
import { createGoal } from "@/app/actions/goals";
import { FormMessage, SubmitButton } from "@/components/ui";

export function GoalForm({ defaults }: { defaults: { title: string; start: string; end: string } }) {
  const [state, action] = useActionState(createGoal, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <div>
        <label className="label" htmlFor="title">Navn</label>
        <input className="input" id="title" name="title" defaultValue={defaults.title} maxLength={60} required />
      </div>
      <div>
        <label className="label" htmlFor="targetPoints">Pointmål for holdet</label>
        <input className="input" id="targetPoints" name="targetPoints" type="number" inputMode="numeric" min={1} defaultValue={500} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="startDate">Fra</label>
          <input className="input" id="startDate" name="startDate" type="date" defaultValue={defaults.start} required />
        </div>
        <div>
          <label className="label" htmlFor="endDate">Til</label>
          <input className="input" id="endDate" name="endDate" type="date" defaultValue={defaults.end} required />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Gemmer…">Sæt mål</SubmitButton>
    </form>
  );
}
