import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Profile = { id: string; full_name: string; email: string; role: "admin" | "student" };

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles").select("id, full_name, email, role").eq("id", user.id).single();
  return (data as Profile) ?? null;
}

export async function requireRole(role: "admin" | "student"): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== role) redirect(profile.role === "admin" ? "/admin" : "/student");
  return profile;
}
