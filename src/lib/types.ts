import type { ObjectId } from "mongodb";

export type Unit = "km" | "min" | "gang";
export type Intensity = "let" | "moderat" | "haard";

export interface UserDoc {
  _id: ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  isAdmin: boolean;
  teamId: ObjectId | null;
  createdAt: Date;
}

export interface TeamDoc {
  _id: ObjectId;
  name: string | null;
  inviteCode: string;
  memberIds: ObjectId[];
  createdAt: Date;
}

export interface ActivityTypeDoc {
  _id: ObjectId;
  name: string;
  emoji: string;
  unit: Unit;
  pointsPerUnit: number;
  intensityEnabled: boolean;
  /** Typisk tempo i km/t, bruges kun til at vise "ca. point pr. time" for km-aktiviteter */
  typicalKmh: number | null;
  active: boolean;
  sortOrder: number;
}

export interface EntryDoc {
  _id: ObjectId;
  userId: ObjectId;
  teamId: ObjectId;
  activityTypeId: ObjectId;
  activityName: string;
  emoji: string;
  unit: Unit;
  amount: number;
  intensity: Intensity | null;
  /** YYYY-MM-DD */
  date: string;
  /** Point før dagsloft */
  rawPoints: number;
  /** Point efter dagsloft (det der tæller) */
  points: number;
  note: string;
  reactions: Record<string, string[]>;
  createdAt: Date;
}

export interface SettingsDoc {
  _id: "global";
  /** 0 = intet loft */
  dailyCap: number;
  intensity: Record<Intensity, number>;
  jointBonusEnabled: boolean;
  jointBonusPoints: number;
}

export interface GoalDoc {
  _id: ObjectId;
  teamId: ObjectId;
  title: string;
  targetPoints: number;
  startDate: string;
  endDate: string;
  createdBy: ObjectId;
  createdAt: Date;
}

/** Serialiserbare udgaver til klient-komponenter */
export interface ActivityTypeDTO {
  id: string;
  name: string;
  emoji: string;
  unit: Unit;
  pointsPerUnit: number;
  intensityEnabled: boolean;
  typicalKmh: number | null;
  active: boolean;
}

export interface ScoringSettingsDTO {
  dailyCap: number;
  intensity: Record<Intensity, number>;
}

export type FormState = { error?: string; message?: string } | undefined;
