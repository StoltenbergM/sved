"use client";

import { useActionState } from "react";
import { signup } from "@/app/actions/auth";
import { FormMessage, SubmitButton } from "@/components/ui";

export function SignupForm({ needsCode }: { needsCode: boolean }) {
  const [state, action] = useActionState(signup, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="name">Navn</label>
        <input className="input" id="name" name="name" autoComplete="given-name" maxLength={40} required placeholder="Fx Mia" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="password">Adgangskode</label>
        <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={6} required />
      </div>
      {needsCode && (
        <div>
          <label className="label" htmlFor="code">Invitationskode</label>
          <input className="input" id="code" name="code" required placeholder="Spørg den der inviterede dig" />
        </div>
      )}
      <FormMessage state={state} />
      <SubmitButton pendingText="Opretter…">Opret profil</SubmitButton>
    </form>
  );
}
