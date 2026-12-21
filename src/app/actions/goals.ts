"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { cols } from "@/lib/db";
import { requireTeamUser } from "@/lib/auth";
import { isValidDate } from "@/lib/dates";
import type { FormState } from "@/lib/types";

export async function createGoal(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireTeamUser();
  const title = String(formData.get("title") ?? "").trim().slice(0, 60);
  const targetPoints = Math.round(Number(formData.get("targetPoints")));
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");

  if (!title) return { error: "Giv målet et navn." };
  if (!Number.isFinite(targetPoints) || targetPoints < 1) return { error: "Skriv et pointmål." };
  if (!isValidDate(startDate) || !isValidDate(endDate)) return { error: "Vælg start- og slutdato." };
  if (endDate < startDate) return { error: "Slutdatoen skal være efter startdatoen." };

  const { goals } = await cols();
  await goals.insertOne({
    teamId: user.teamId,
    title,
    targetPoints,
    startDate,
    endDate,
    createdBy: user._id,
    createdAt: new Date(),
  });
  revalidatePath("/", "layout");
  return { message: "Målet er sat. Afsted!" };
}

export async function deleteGoal(formData: FormData) {
  const user = await requireTeamUser();
  const id = String(formData.get("goalId") ?? "");
  if (!ObjectId.isValid(id)) return;
  const { goals } = await cols();
  await goals.deleteOne({ _id: new ObjectId(id), teamId: user.teamId });
  revalidatePath("/", "layout");
}
