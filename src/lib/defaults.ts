import type { ActivityTypeDoc, SettingsDoc } from "./types";

type NewActivityType = Omit<ActivityTypeDoc, "_id">;

export const DEFAULT_ACTIVITY_TYPES: NewActivityType[] = [
  { name: "Løb", emoji: "🏃", unit: "km", pointsPerUnit: 10, intensityEnabled: false, typicalKmh: 10, active: true, sortOrder: 1 },
  { name: "Gåtur", emoji: "🚶", unit: "km", pointsPerUnit: 5, intensityEnabled: false, typicalKmh: 5, active: true, sortOrder: 2 },
  { name: "Cykling", emoji: "🚲", unit: "min", pointsPerUnit: 0.5, intensityEnabled: false, typicalKmh: null, active: true, sortOrder: 3 },
  { name: "Cykling høj intensitet", emoji: "🚴", unit: "min", pointsPerUnit: 1, intensityEnabled: false, typicalKmh: null, active: true, sortOrder: 4 },
  { name: "Styrketræning", emoji: "🏋️", unit: "min", pointsPerUnit: 1, intensityEnabled: true, typicalKmh: null, active: true, sortOrder: 5 },
  { name: "Holdsport", emoji: "⚽", unit: "min", pointsPerUnit: 0.5, intensityEnabled: true, typicalKmh: null, active: true, sortOrder: 6 },
  { name: "Yoga / udstrækning", emoji: "🧘", unit: "min", pointsPerUnit: 0.5, intensityEnabled: false, typicalKmh: null, active: true, sortOrder: 7 },
];

export const DEFAULT_SETTINGS: Omit<SettingsDoc, "_id"> = {
  dailyCap: 150,
  intensity: { let: 0.75, moderat: 1, haard: 1.5 },
  jointBonusEnabled: false,
  jointBonusPoints: 10,
};
