"use server";

import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { cols } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { recalcHistory } from "@/lib/points";
import { parseAmount } from "@/lib/scoring";
import type { FormState, Unit } from "@/lib/types";

const UNITS: Unit[] = ["km", "min", "gang"];

function num(v: FormDataEntryValue | null): number {
  return parseAmount(v);
}

export async function saveActivityType(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const { activityTypes } = await cols();
  const id = String(formData.get("typeId") ?? "");
  const recalc = formData.get("mode") === "recalc";

  const name = String(formData.get("name") ?? "").trim().slice(0, 40);
  const emoji = String(formData.get("emoji") ?? "").trim().slice(0, 8) || "🏅";
  const pointsPerUnit = num(formData.get("pointsPerUnit"));
  const intensityEnabled = formData.get("intensityEnabled") === "on";
  const active = formData.get("active") === "on";
  const kmhRaw = String(formData.get("typicalKmh") ?? "").trim();
  const typicalKmh = kmhRaw ? num(kmhRaw) : null;
  const sortOrder = Math.round(num(formData.get("sortOrder"))) || 0;

  if (!name) return { error: "Aktiviteten skal have et navn." };
  if (!Number.isFinite(pointsPerUnit) || pointsPerUnit < 0) return { error: "Point pr. enhed skal være et tal (0 eller mere)." };
  if (typicalKmh !== null && (!Number.isFinite(typicalKmh) || typicalKmh <= 0)) return { error: "Typisk tempo skal være et positivt tal." };

  const fields = { name, emoji, pointsPerUnit, intensityEnabled, active, typicalKmh, sortOrder };

  if (!id) {
    const unit = String(formData.get("unit") ?? "") as Unit;
    if (!UNITS.includes(unit)) return { error: "Vælg en enhed." };
    await activityTypes.insertOne({ ...fields, unit });
    revalidatePath("/", "layout");
    return { message: `${name} er oprettet.` };
  }

  if (!ObjectId.isValid(id)) return { error: "Ukendt aktivitet." };
  const _id = new ObjectId(id);
  // Enheden kan ikke ændres bagefter, da gamle registreringer er målt i den gamle enhed
  await activityTypes.updateOne({ _id }, { $set: fields });

  let message = "Gemt. Gælder for nye registreringer.";
  if (recalc) {
    const n = await recalcHistory(_id);
    message = `Gemt og genberegnet (${n} registreringer).`;
  }
  revalidatePath("/", "layout");
  return { message };
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const recalc = formData.get("mode") === "recalc";
  const dailyCap = Math.round(num(formData.get("dailyCap")));
  const let_ = num(formData.get("intensity_let"));
  const moderat = num(formData.get("intensity_moderat"));
  const haard = num(formData.get("intensity_haard"));
  const jointBonusEnabled = formData.get("jointBonusEnabled") === "on";
  const jointBonusPoints = Math.round(num(formData.get("jointBonusPoints")));

  if (!Number.isFinite(dailyCap) || dailyCap < 0) return { error: "Dagsloftet skal være 0 (intet loft) eller mere." };
  if (![let_, moderat, haard].every((x) => Number.isFinite(x) && x > 0)) return { error: "Intensitets-gangefaktorer skal være positive tal." };
  if (!Number.isFinite(jointBonusPoints) || jointBonusPoints < 0) return { error: "Bonuspoint skal være 0 eller mere." };

  const { settings } = await cols();
  await settings.updateOne(
    { _id: "global" },
    {
      $set: {
        dailyCap,
        intensity: { let: let_, moderat, haard },
        jointBonusEnabled,
        jointBonusPoints,
      },
    },
    { upsert: true },
  );

  let message = "Gemt. Gælder for nye registreringer.";
  if (recalc) {
    const n = await recalcHistory();
    message = `Gemt og hele historikken er genberegnet (${n} registreringer).`;
  }
  revalidatePath("/", "layout");
  return { message };
}

export async function setAdmin(formData: FormData) {
  const me = await requireAdmin();
  const id = String(formData.get("userId") ?? "");
  const makeAdmin = formData.get("makeAdmin") === "1";
  if (!ObjectId.isValid(id)) return;
  const _id = new ObjectId(id);
  if (_id.equals(me._id) && !makeAdmin) return; // man kan ikke fjerne sig selv som admin
  const { users } = await cols();
  await users.updateOne({ _id }, { $set: { isAdmin: makeAdmin } });
  revalidatePath("/admin");
}

const PW_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("userId") ?? "");
  if (!ObjectId.isValid(id)) return { error: "Ukendt bruger." };
  const { users } = await cols();
  const user = await users.findOne({ _id: new ObjectId(id) });
  if (!user) return { error: "Ukendt bruger." };
  let temp = "";
  for (let i = 0; i < 8; i++) temp += PW_CHARS[randomInt(PW_CHARS.length)];
  await users.updateOne({ _id: user._id }, { $set: { passwordHash: await bcrypt.hash(temp, 10) } });
  return { message: `Ny midlertidig adgangskode til ${user.name}: ${temp}` };
}
