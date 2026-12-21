"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cols } from "@/lib/db";
import { requireTeamUser, requireUser } from "@/lib/auth";
import { getSettings, recomputeDay } from "@/lib/points";
import { calcRawPoints, INTENSITIES, parseAmount } from "@/lib/scoring";
import { daysBetween, isValidDate, todayStr } from "@/lib/dates";
import { REACTION_EMOJIS } from "@/lib/stats";
import type { FormState, Intensity } from "@/lib/types";

const MAX_AMOUNT = { km: 300, min: 720, gang: 10 } as const;
const MAX_DAYS_BACK = 31;

export async function logEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireTeamUser();
  const typeId = String(formData.get("activityTypeId") ?? "");
  if (!ObjectId.isValid(typeId)) return { error: "Vælg en aktivitet." };

  const { activityTypes, entries } = await cols();
  const type = await activityTypes.findOne({ _id: new ObjectId(typeId), active: true });
  if (!type) return { error: "Aktiviteten findes ikke længere." };

  const amount = parseAmount(formData.get("amount"));
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Skriv hvor meget du har trænet." };
  if (amount > MAX_AMOUNT[type.unit]) return { error: "Det lyder af lidt meget… tjek tallet." };

  const date = String(formData.get("date") ?? "");
  const today = todayStr();
  if (!isValidDate(date) || date > today) return { error: "Vælg en gyldig dato (ikke i fremtiden)." };
  if (daysBetween(date, today) > MAX_DAYS_BACK) return { error: `Du kan højst logge ${MAX_DAYS_BACK} dage tilbage.` };

  let intensity: Intensity | null = null;
  if (type.intensityEnabled) {
    const raw = String(formData.get("intensity") ?? "moderat") as Intensity;
    intensity = INTENSITIES.includes(raw) ? raw : "moderat";
  }
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);

  const settings = await getSettings();
  const rawPoints = calcRawPoints(type, amount, intensity, settings.intensity);

  const res = await entries.insertOne({
    userId: user._id,
    teamId: user.teamId,
    activityTypeId: type._id,
    activityName: type.name,
    emoji: type.emoji,
    unit: type.unit,
    amount,
    intensity,
    date,
    rawPoints,
    points: 0,
    note,
    reactions: {},
    createdAt: new Date(),
  });
  await recomputeDay(user._id, date, settings.dailyCap);

  revalidatePath("/", "layout");
  redirect(`/?nyt=${res.insertedId.toHexString()}`);
}

export async function deleteEntry(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("entryId") ?? "");
  if (!ObjectId.isValid(id)) return;
  const { entries } = await cols();
  const entry = await entries.findOne({ _id: new ObjectId(id) });
  if (!entry) return;
  if (!entry.userId.equals(user._id) && !user.isAdmin) return;
  await entries.deleteOne({ _id: entry._id });
  await recomputeDay(entry.userId, entry.date);
  revalidatePath("/", "layout");
}

export async function toggleReaction(entryId: string, emoji: string) {
  const user = await requireUser();
  if (!ObjectId.isValid(entryId)) return;
  if (!(REACTION_EMOJIS as readonly string[]).includes(emoji)) return;
  const { entries } = await cols();
  const _id = new ObjectId(entryId);
  const entry = await entries.findOne({ _id }, { projection: { reactions: 1 } });
  if (!entry) return;
  const me = user._id.toHexString();
  const has = (entry.reactions?.[emoji] ?? []).includes(me);
  const field = `reactions.${emoji}`;
  await entries.updateOne({ _id }, has ? { $pull: { [field]: me } } : { $addToSet: { [field]: me } });
  revalidatePath("/", "layout");
}
