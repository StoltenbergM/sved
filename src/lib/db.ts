import "server-only";
import { MongoClient, type Db } from "mongodb";
import type {
  ActivityTypeDoc,
  EntryDoc,
  GoalDoc,
  SettingsDoc,
  TeamDoc,
  UserDoc,
} from "./types";
import { DEFAULT_ACTIVITY_TYPES, DEFAULT_SETTINGS } from "./defaults";

declare global {
  var _svedMongo: Promise<MongoClient> | undefined;
  var _svedInit: Promise<void> | undefined;
}

function getClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI mangler. Indsæt din MongoDB connection string i .env.local (lokalt) eller i Vercels environment variables.",
    );
  }
  if (!globalThis._svedMongo) {
    globalThis._svedMongo = new MongoClient(uri).connect().catch((err) => {
      globalThis._svedMongo = undefined;
      throw err;
    });
  }
  return globalThis._svedMongo;
}

async function init(db: Db) {
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("teams").createIndex({ inviteCode: 1 }, { unique: true }),
    db.collection("entries").createIndex({ userId: 1, date: 1 }),
    db.collection("entries").createIndex({ teamId: 1, date: 1 }),
    db.collection("entries").createIndex({ createdAt: -1 }),
    db.collection("goals").createIndex({ teamId: 1 }),
  ]);

  const types = db.collection<Omit<ActivityTypeDoc, "_id">>("activityTypes");
  if ((await types.countDocuments()) === 0) {
    await types.insertMany(DEFAULT_ACTIVITY_TYPES.map((t) => ({ ...t })));
  }

  const settings = db.collection<SettingsDoc>("settings");
  await settings.updateOne(
    { _id: "global" },
    { $setOnInsert: { ...DEFAULT_SETTINGS } },
    { upsert: true },
  );
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  const db = client.db(process.env.MONGODB_DB || "sved");
  if (!globalThis._svedInit) {
    globalThis._svedInit = init(db).catch((err) => {
      globalThis._svedInit = undefined;
      throw err;
    });
  }
  await globalThis._svedInit;
  return db;
}

/** Dokumenttyper uden _id, så MongoDB selv laver ObjectId ved insert. Læsninger giver WithId<…>, som svarer til *Doc-typerne. */
type NoId<T> = Omit<T, "_id">;

export async function cols() {
  const db = await getDb();
  return {
    users: db.collection<NoId<UserDoc>>("users"),
    teams: db.collection<NoId<TeamDoc>>("teams"),
    activityTypes: db.collection<NoId<ActivityTypeDoc>>("activityTypes"),
    entries: db.collection<NoId<EntryDoc>>("entries"),
    settings: db.collection<SettingsDoc>("settings"),
    goals: db.collection<NoId<GoalDoc>>("goals"),
  };
}
