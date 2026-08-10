import { redirect } from "next/navigation";
import { createClient } from "./server";
import { ensureProfile } from "./ensureProfile";

/** Server-side guard for /admin/* pages. Redirects non-admins away. Call at
 * the top of an admin page/layout — RLS backs this up independently (the
 * "admins manage cards" policy), so this is a UX gate, not the only gate. */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await ensureProfile(supabase, user.id, user.email);

  if (!profile?.is_admin) redirect("/");

  return { supabase, user, username: profile.username };
}
