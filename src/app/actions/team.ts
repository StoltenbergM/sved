"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cols } from "@/lib/db";
import { requireTeamUser, requireUser } from "@/lib/auth";
import type { FormState } from "@/lib/types";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCode() {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return s;
}

export async function createTeam(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.teamId) redirect("/");
  const name = String(formData.get("name") ?? "").trim().slice(0, 40) || null;
  const { teams, users } = await cols();

  let inviteCode = makeCode();
  while (await teams.findOne({ inviteCode })) inviteCode = makeCode();

  const res = await teams.insertOne({ name, inviteCode, memberIds: [user._id], createdAt: new Date() });
  await users.updateOne({ _id: user._id }, { $set: { teamId: res.insertedId } });
  revalidatePath("/", "layout");
  redirect("/profil");
}

export async function joinTeam(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.teamId) redirect("/");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!code) return { error: "Skriv holdets kode." };
  const { teams, users } = await cols();

  // Atomisk: kun hvis der stadig er plads (max 2)
  const team = await teams.findOneAndUpdate(
    { inviteCode: code, "memberIds.1": { $exists: false } },
    { $addToSet: { memberIds: user._id } },
    { returnDocument: "after" },
  );
  if (!team) {
    const exists = await teams.findOne({ inviteCode: code });
    return { error: exists ? "Holdet er allerede fuldt (2 personer)." : "Der findes intet hold med den kode." };
  }
  await users.updateOne({ _id: user._id }, { $set: { teamId: team._id } });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function renameTeam(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireTeamUser();
  const name = String(formData.get("name") ?? "").trim().slice(0, 40) || null;
  const { teams } = await cols();
  await teams.updateOne({ _id: user.teamId }, { $set: { name } });
  revalidatePath("/", "layout");
  return { message: name ? "Holdnavnet er gemt." : "Holdet bruger nu jeres navne." };
}
