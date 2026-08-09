import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/requireAdmin";
import { CardForm } from "@/components/admin/CardForm";

export default async function NewCardPage() {
  await requireAdmin();

  return (
    <div style={{ minHeight: "100vh", padding: "32px 20px", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 26, margin: 0 }}>New card</h1>
          <Link href="/admin/cards" className="btn btn-ghost">
            ← Content bank
          </Link>
        </div>
        <CardForm />
      </div>
    </div>
  );
}
