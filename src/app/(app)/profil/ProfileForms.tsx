"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/actions/auth";
import { renameTeam } from "@/app/actions/team";
import { FormMessage, SubmitButton } from "@/components/ui";

export function RenameTeamForm({ current }: { current: string }) {
  const [state, action] = useActionState(renameTeam, undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <label className="label" htmlFor="team-name">Holdnavn (tomt = jeres navne)</label>
      <div className="flex gap-2">
        <input className="input" id="team-name" name="name" defaultValue={current} maxLength={40} />
        <SubmitButton className="btn-ghost shrink-0">Gem</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <div>
        <label className="label" htmlFor="current">Nuværende adgangskode</label>
        <input className="input" id="current" name="current" type="password" autoComplete="current-password" required />
      </div>
      <div>
        <label className="label" htmlFor="next">Ny adgangskode</label>
        <input className="input" id="next" name="next" type="password" autoComplete="new-password" minLength={6} required />
      </div>
      <FormMessage state={state} />
      <SubmitButton>Skift adgangskode</SubmitButton>
    </form>
  );
}
