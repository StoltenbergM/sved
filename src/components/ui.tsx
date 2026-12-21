"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function SubmitButton({
  children,
  pendingText,
  className = "btn w-full",
  formAction,
}: {
  children: ReactNode;
  pendingText?: string;
  className?: string;
  formAction?: (formData: FormData) => void | Promise<void>;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} formAction={formAction}>
      {pending ? (pendingText ?? "Gemmer…") : children}
    </button>
  );
}

export function FormMessage({ state }: { state: { error?: string; message?: string } | undefined }) {
  if (!state) return null;
  if (state.error) {
    return <p className="rounded-lg bg-ember/15 px-3 py-2 text-sm text-ember">{state.error}</p>;
  }
  if (state.message) {
    return <p className="rounded-lg bg-leaf/15 px-3 py-2 text-sm text-leaf">{state.message}</p>;
  }
  return null;
}
