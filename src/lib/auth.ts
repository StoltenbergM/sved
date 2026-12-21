import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { cols } from "./db";
import { readSessionUserId } from "./session";
import type { UserDoc } from "./types";

export const getCurrentUser = cache(async (): Promise<UserDoc | null> => {
  const id = await readSessionUserId();
  if (!id || !ObjectId.isValid(id)) return null;
  const { users } = await cols();
  return users.findOne({ _id: new ObjectId(id) });
});

export async function requireUser(): Promise<UserDoc> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export type TeamUser = UserDoc & { teamId: ObjectId };

export async function requireTeamUser(): Promise<TeamUser> {
  const user = await requireUser();
  if (!user.teamId) redirect("/hold");
  return user as TeamUser;
}

export async function requireAdmin(): Promise<UserDoc> {
  const user = await requireUser();
  if (!user.isAdmin) redirect("/");
  return user;
}
