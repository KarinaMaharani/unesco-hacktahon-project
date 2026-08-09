import type { SupabaseClient } from "@supabase/supabase-js";
import { FALLBACK_ARCHETYPES, type Archetype, type CatKey, type DecoyKind, type TellType } from "./data";
import type { Database } from "@/lib/supabase/types";

type CardRow = Database["public"]["Tables"]["cards"]["Row"];

function rowToArchetype(row: CardRow): Archetype {
  return {
    name: row.name,
    cat: row.category as CatKey,
    handle: row.handle,
    pre: row.headline_pre,
    post: row.headline_post,
    word: {
      label: row.headline_flagged,
      real: row.headline_flagged_real,
      tellType: row.headline_tell_type as TellType,
    },
    zone2:
      row.zone2_kind === "none"
        ? { kind: "none" }
        : {
            kind: row.zone2_kind as "link" | "timestamp" | "badge",
            label: row.zone2_label ?? undefined,
            real: row.zone2_real ?? undefined,
            tellType: (row.zone2_tell_type as TellType) ?? undefined,
          },
    image: {
      label: row.image_label,
      real: row.image_real,
      tellType: (row.image_tell_type as TellType) ?? undefined,
      imageUrl: row.image_url,
    },
    decoy: {
      kind: row.decoy_kind as DecoyKind,
      label: row.decoy_label,
      real: row.decoy_real,
    },
    shouldReject: row.should_reject,
    boss: row.boss_hint,
    runsOn: row.runs_on,
    track: row.track,
    tell: row.tell,
  };
}

/** Loads the active content bank from Supabase (server-side). Falls back to
 * the built-in archetypes if the table is empty or the query fails, so the
 * game still runs before `supabase/seed_cards.sql` has been applied. */
export async function loadCards(
  supabase: SupabaseClient<Database>
): Promise<{ archetypes: Archetype[]; fromDatabase: boolean }> {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) {
    return { archetypes: FALLBACK_ARCHETYPES, fromDatabase: false };
  }

  return { archetypes: data.map(rowToArchetype), fromDatabase: true };
}
