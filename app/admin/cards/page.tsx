import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/requireAdmin";

export default async function AdminCardsPage() {
  const { supabase } = await requireAdmin();

  const { data: cards, error } = await supabase
    .from("cards")
    .select("id, name, category, is_active, sort_order, image_url")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <div style={{ minHeight: "100vh", padding: "32px 20px", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 26, margin: 0 }}>Content bank</h1>
          <Link href="/" className="btn btn-ghost">
            ← Home
          </Link>
        </div>
        <Link href="/admin/cards/new" className="btn btn-primary" style={{ alignSelf: "flex-start", height: 42, paddingInline: 20 }}>
          + New card
        </Link>

        {error && <div style={{ fontSize: 13, color: "var(--color-accent-700)" }}>{error.message}</div>}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {cards?.map((c) => (
            <Link
              key={c.id}
              href={`/admin/cards/${c.id}`}
              className="card blueprint"
              style={{ padding: 12, display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: "inherit", position: "relative" }}
            >
              <div style={{ width: 48, height: 36, flex: "none", background: "var(--color-neutral-100)", border: "1px solid var(--color-divider)", overflow: "hidden" }}>
                {c.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- thumbnail of an arbitrary uploaded URL
                  <img src={c.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                <div style={{ fontSize: 11, color: "var(--color-neutral-600)" }}>{c.category}</div>
              </div>
              {!c.is_active && <span className="tag tag-neutral">inactive</span>}
            </Link>
          ))}
          {cards?.length === 0 && (
            <div style={{ fontSize: 13, opacity: 0.7 }}>No cards yet — run supabase/seed_cards.sql, or create your first one.</div>
          )}
        </div>
      </div>
    </div>
  );
}
