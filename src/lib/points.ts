import "server-only";
import type { AnyBulkWriteOperation, ObjectId } from "mongodb";
import { cols } from "./db";
import { DEFAULT_SETTINGS } from "./defaults";
import { calcRawPoints } from "./scoring";
import type { EntryDoc, SettingsDoc } from "./types";

export async function getSettings(): Promise<SettingsDoc> {
  const { settings } = await cols();
  const s = await settings.findOne({ _id: "global" });
  return {
    ...DEFAULT_SETTINGS,
    ...(s ?? {}),
    _id: "global",
    intensity: { ...DEFAULT_SETTINGS.intensity, ...(s?.intensity ?? {}) },
  };
}

/**
 * Fordeler dagsloftet over én persons registreringer på én dag.
 * Det der er registreret først, får sine point først.
 */
export async function recomputeDay(userId: ObjectId, date: string, dailyCap?: number) {
  const { entries } = await cols();
  const cap = dailyCap ?? (await getSettings()).dailyCap;
  const list = await entries.find({ userId, date }).sort({ createdAt: 1, _id: 1 }).toArray();
  let remaining = cap > 0 ? cap : Number.POSITIVE_INFINITY;
  const ops: AnyBulkWriteOperation<Omit<EntryDoc, "_id">>[] = [];
  for (const e of list) {
    const pts = Math.max(0, Math.min(e.rawPoints, remaining));
    remaining -= pts;
    if (pts !== e.points) {
      ops.push({ updateOne: { filter: { _id: e._id }, update: { $set: { points: pts } } } });
    }
  }
  if (ops.length) await entries.bulkWrite(ops);
}

/**
 * Genberegner point for gamle registreringer ud fra de nuværende regler.
 * Med typeId: kun den aktivitetstype. Uden: alle registreringer (fx når dagsloft eller intensitet ændres).
 */
export async function recalcHistory(typeId?: ObjectId): Promise<number> {
  const { entries, activityTypes } = await cols();
  const settings = await getSettings();
  const types = new Map(
    (await activityTypes.find().toArray()).map((t) => [t._id.toHexString(), t]),
  );

  const list = await entries.find(typeId ? { activityTypeId: typeId } : {}).toArray();
  const ops: AnyBulkWriteOperation<Omit<EntryDoc, "_id">>[] = [];
  const days = new Map<string, { userId: ObjectId; date: string }>();

  for (const e of list) {
    const t = types.get(e.activityTypeId.toHexString());
    if (!t) continue;
    const rawPoints = calcRawPoints(t, e.amount, e.intensity, settings.intensity);
    ops.push({
      updateOne: {
        filter: { _id: e._id },
        update: { $set: { rawPoints, activityName: t.name, emoji: t.emoji } },
      },
    });
    days.set(`${e.userId.toHexString()}|${e.date}`, { userId: e.userId, date: e.date });
  }
  if (ops.length) await entries.bulkWrite(ops);

  for (const { userId, date } of days.values()) {
    await recomputeDay(userId, date, settings.dailyCap);
  }
  return list.length;
}
