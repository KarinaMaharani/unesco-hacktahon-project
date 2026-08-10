import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

/** Fetches the caller's profile, creating it on the fly if it's missing.
 *
 * A profile can end up missing if signup happened while email confirmation
 * was required: at that point there's no active session yet, so the
 * insert attempted right after `signUp()` gets silently rejected by RLS
 * (`auth.uid() = id` has no `auth.uid()` to match). Calling this once the
 * user has a real session — e.g. on first authenticated page load — heals
 * that gap instead of leaving the account without a `profiles` row forever. */
export async function ensureProfile(
  supabase: SupabaseClient<Database>,
  userId: string,
  email: string | null | undefined
): Promise<Profile | null> {
  const { data: existing } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (existing) return existing;

  const fallbackUsername = (email ?? "player").split("@")[0];
  const { data: created } = await supabase
    .from("profiles")
    .upsert({ id: userId, username: fallbackUsername }, { onConflict: "id" })
    .select("*")
    .maybeSingle();

  return created;
}
