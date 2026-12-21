"use client";

import { useActionState } from "react";
import { createTeam, joinTeam } from "@/app/actions/team";
import { FormMessage, SubmitButton } from "@/components/ui";

export function JoinTeamForm() {
  const [state, action] = useActionState(joinTeam, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input
        className="input text-center font-mono text-xl tracking-[0.3em] uppercase"
        name="code"
        placeholder="ABC123"
        maxLength={6}
        autoCapitalize="characters"
        autoComplete="off"
        required
      />
      <FormMessage state={state} />
      <SubmitButton pendingText="Tilmelder…">Hop på holdet</SubmitButton>
    </form>
  );
}

export function CreateTeamForm() {
  const [state, action] = useActionState(createTeam, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <div>
        <label className="label" htmlFor="team-name">Holdnavn (valgfrit)</label>
        <input className="input" id="team-name" name="name" maxLength={40} placeholder="Ellers bruges jeres navne, fx Mia & Mads" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-ghost w-full" pendingText="Opretter…">Opret hold</SubmitButton>
    </form>
  );
}
