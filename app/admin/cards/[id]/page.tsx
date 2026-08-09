import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/requireAdmin";
import { CardForm } from "@/components/admin/CardForm";

export default async function EditCardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: card } = await supabase.from("cards").select("*").eq("id", id).maybeSingle();
  if (!card) notFound();

  return (
    <div style={{ minHeight: "100vh", padding: "32px 20px", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 26, margin: 0 }}>{card.name}</h1>
          <Link href="/admin/cards" className="btn btn-ghost">
            ← Content bank
          </Link>
        </div>
        <CardForm card={card} />
      </div>
    </div>
  );
}
