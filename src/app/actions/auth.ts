"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { cols } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { requireUser } from "@/lib/auth";
import type { FormState } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const code = String(formData.get("code") ?? "").trim();

  if (!name || name.length > 40) return { error: "Skriv dit navn (max 40 tegn)." };
  if (!EMAIL_RE.test(email)) return { error: "Det ligner ikke en gyldig email." };
  if (password.length < 6) return { error: "Adgangskoden skal være mindst 6 tegn." };
  const requiredCode = process.env.SIGNUP_CODE?.trim();
  if (requiredCode && code !== requiredCode) return { error: "Forkert invitationskode." };

  const { users } = await cols();
  if (await users.findOne({ email })) return { error: "Der findes allerede en profil med den email." };

  // Den allerførste bruger bliver automatisk admin
  const isFirst = (await users.countDocuments()) === 0;
  const passwordHash = await bcrypt.hash(password, 10);
  const res = await users.insertOne({
    email,
    name,
    passwordHash,
    isAdmin: isFirst,
    teamId: null,
    createdAt: new Date(),
  });

  await createSession(res.insertedId.toHexString());
  redirect("/hold");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const { users } = await cols();
  const user = await users.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Forkert email eller adgangskode." };
  }
  await createSession(user._id.toHexString());
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  if (!(await bcrypt.compare(current, user.passwordHash))) return { error: "Den nuværende adgangskode er forkert." };
  if (next.length < 6) return { error: "Den nye adgangskode skal være mindst 6 tegn." };
  const { users } = await cols();
  await users.updateOne({ _id: user._id }, { $set: { passwordHash: await bcrypt.hash(next, 10) } });
  return { message: "Adgangskoden er ændret." };
}
