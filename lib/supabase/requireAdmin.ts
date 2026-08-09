import { redirect } from "next/navigation";
import { createClient } from "./server";

/** Server-side guard for /admin/* pages. Redirects non-admins away. Call at
 * the top of an admin page/layout — RLS backs this up independently (the
 * "admins manage cards" policy), so this is a UX gate, not the only gate. */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("is_admin, username").eq("id", user.id).maybeSingle();

  if (!profile?.is_admin) redirect("/");

  return { supabase, user, username: profile.username };
}
