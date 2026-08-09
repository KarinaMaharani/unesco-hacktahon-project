"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/types";

type CardRow = Database["public"]["Tables"]["cards"]["Row"];

const CATEGORIES = ["drama", "official", "grass", "sponsored"] as const;
const TELL_TYPES = ["phrasing", "link", "ai_image", "vague", "disclosure", "timestamp", "stock_photo"] as const;
const ZONE2_KINDS = ["none", "link", "timestamp", "badge"] as const;
const DECOY_KINDS = ["timestamp", "badge", "share_count", "follower_count"] as const;

type FormState = {
  name: string;
  category: (typeof CATEGORIES)[number];
  handle: string;
  headline_pre: string;
  headline_flagged: string;
  headline_post: string;
  headline_flagged_real: boolean;
  headline_tell_type: (typeof TELL_TYPES)[number];
  zone2_kind: (typeof ZONE2_KINDS)[number];
  zone2_label: string;
  zone2_real: boolean;
  zone2_tell_type: (typeof TELL_TYPES)[number] | "";
  image_label: string;
  image_url: string;
  image_real: boolean;
  image_tell_type: (typeof TELL_TYPES)[number] | "";
  decoy_kind: (typeof DECOY_KINDS)[number];
  decoy_label: string;
  should_reject: boolean;
  boss_hint: string;
  runs_on: string;
  track: string;
  tell: string;
  is_active: boolean;
  sort_order: number;
};

function fromRow(row?: CardRow): FormState {
  return {
    name: row?.name ?? "",
    category: (row?.category as FormState["category"]) ?? "drama",
    handle: row?.handle ?? "",
    headline_pre: row?.headline_pre ?? "",
    headline_flagged: row?.headline_flagged ?? "",
    headline_post: row?.headline_post ?? "",
    headline_flagged_real: row?.headline_flagged_real ?? true,
    headline_tell_type: (row?.headline_tell_type as FormState["headline_tell_type"]) ?? "phrasing",
    zone2_kind: (row?.zone2_kind as FormState["zone2_kind"]) ?? "none",
    zone2_label: row?.zone2_label ?? "",
    zone2_real: row?.zone2_real ?? true,
    zone2_tell_type: (row?.zone2_tell_type as FormState["zone2_tell_type"]) ?? "",
    image_label: row?.image_label ?? "",
    image_url: row?.image_url ?? "",
    image_real: row?.image_real ?? true,
    image_tell_type: (row?.image_tell_type as FormState["image_tell_type"]) ?? "",
    decoy_kind: (row?.decoy_kind as FormState["decoy_kind"]) ?? "share_count",
    decoy_label: row?.decoy_label ?? "",
    should_reject: row?.should_reject ?? true,
    boss_hint: row?.boss_hint ?? "",
    runs_on: row?.runs_on ?? "",
    track: row?.track ?? "",
    tell: row?.tell ?? "",
    is_active: row?.is_active ?? true,
    sort_order: row?.sort_order ?? 0,
  };
}

export function CardForm({ card }: { card?: CardRow }) {
  const router = useRouter();
  const isEdit = !!card;
  const [form, setForm] = useState<FormState>(() => fromRow(card));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleImageUpload(file: File) {
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext ?? "jpg"}`;

    const { error: uploadError } = await supabase.storage.from("card-images").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) {
      setError("Upload failed: " + uploadError.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("card-images").getPublicUrl(path);
    set("image_url", data.publicUrl);
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const supabase = createClient();

    const payload = {
      name: form.name,
      category: form.category,
      handle: form.handle,
      headline_pre: form.headline_pre,
      headline_flagged: form.headline_flagged,
      headline_post: form.headline_post,
      headline_flagged_real: form.headline_flagged_real,
      headline_tell_type: form.headline_tell_type,
      zone2_kind: form.zone2_kind,
      zone2_label: form.zone2_kind === "none" ? null : form.zone2_label || null,
      zone2_real: form.zone2_kind === "none" ? null : form.zone2_real,
      zone2_tell_type: form.zone2_kind === "none" ? null : form.zone2_tell_type || null,
      image_label: form.image_label,
      image_url: form.image_url || null,
      image_real: form.image_real,
      image_tell_type: form.image_tell_type || null,
      decoy_kind: form.decoy_kind,
      decoy_label: form.decoy_label,
      should_reject: form.should_reject,
      boss_hint: form.boss_hint,
      runs_on: form.runs_on,
      track: form.track,
      tell: form.tell,
      is_active: form.is_active,
      sort_order: form.sort_order,
    };

    const { error: saveError } = isEdit
      ? await supabase.from("cards").update(payload).eq("id", card.id)
      : await supabase.from("cards").insert(payload);

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }
    router.push("/admin/cards");
    router.refresh();
  }

  async function handleDelete() {
    if (!card) return;
    if (!confirm(`Permanently delete "${card.name}"? This can't be undone.`)) return;
    setDeleting(true);
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("cards").delete().eq("id", card.id);
    if (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
      return;
    }
    router.push("/admin/cards");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 640 }}>
      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Identity</legend>
        <div className="field">
          <label>Name (unique, shown in Field Guide once discovered)</label>
          <input className="input" required value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div className="field" style={{ flex: 1 }}>
            <label>Category</label>
            <select className="input" value={form.category} onChange={(e) => set("category", e.target.value as FormState["category"])}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Handle</label>
            <input className="input" required placeholder="@handle" value={form.handle} onChange={(e) => set("handle", e.target.value)} />
          </div>
        </div>
      </fieldset>

      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Headline (flaggable word/phrase)</legend>
        <div className="field">
          <label>Text before the flagged phrase</label>
          <input className="input" value={form.headline_pre} onChange={(e) => set("headline_pre", e.target.value)} />
        </div>
        <div className="field">
          <label>Flagged phrase</label>
          <input className="input" required value={form.headline_flagged} onChange={(e) => set("headline_flagged", e.target.value)} />
        </div>
        <div className="field">
          <label>Text after the flagged phrase</label>
          <input className="input" value={form.headline_post} onChange={(e) => set("headline_post", e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <label className="radio">
            <input type="checkbox" checked={form.headline_flagged_real} onChange={(e) => set("headline_flagged_real", e.target.checked)} />
            <span className="dot" /> Is a real tell (uncheck for a red herring)
          </label>
        </div>
        <div className="field">
          <label>Tell type</label>
          <select className="input" value={form.headline_tell_type} onChange={(e) => set("headline_tell_type", e.target.value as FormState["headline_tell_type"])}>
            {TELL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Secondary zone</legend>
        <div className="field">
          <label>Kind</label>
          <select className="input" value={form.zone2_kind} onChange={(e) => set("zone2_kind", e.target.value as FormState["zone2_kind"])}>
            {ZONE2_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        {form.zone2_kind !== "none" && (
          <>
            <div className="field">
              <label>Label</label>
              <input className="input" value={form.zone2_label} onChange={(e) => set("zone2_label", e.target.value)} />
            </div>
            <label className="radio">
              <input type="checkbox" checked={form.zone2_real} onChange={(e) => set("zone2_real", e.target.checked)} />
              <span className="dot" /> Is a real tell
            </label>
            <div className="field">
              <label>Tell type</label>
              <select className="input" value={form.zone2_tell_type} onChange={(e) => set("zone2_tell_type", e.target.value as FormState["zone2_tell_type"])}>
                <option value="">—</option>
                {TELL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </fieldset>

      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Image</legend>
        <div className="field">
          <label>Caption (always shown, with or without a photo)</label>
          <input className="input" required value={form.image_label} onChange={(e) => set("image_label", e.target.value)} />
        </div>
        <div className="field">
          <label>Photo (optional — leave empty to keep the placeholder-icon look)</label>
          <input
            className="input"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageUpload(file);
            }}
          />
          {uploading && <span style={{ fontSize: 12, color: "var(--color-neutral-600)" }}>Uploading…</span>}
        </div>
        {form.image_url && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary uploaded URL */}
            <img src={form.image_url} alt="" style={{ width: 96, height: 72, objectFit: "cover", border: "1px solid var(--color-divider)" }} />
            <button type="button" className="btn btn-ghost" onClick={() => set("image_url", "")}>
              Remove photo
            </button>
          </div>
        )}
        <label className="radio">
          <input type="checkbox" checked={form.image_real} onChange={(e) => set("image_real", e.target.checked)} />
          <span className="dot" /> Is a real tell
        </label>
        <div className="field">
          <label>Tell type</label>
          <select className="input" value={form.image_tell_type} onChange={(e) => set("image_tell_type", e.target.value as FormState["image_tell_type"])}>
            <option value="">—</option>
            {TELL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Decoy (always harmless in this card)</legend>
        <div className="field">
          <label>Kind</label>
          <select className="input" value={form.decoy_kind} onChange={(e) => set("decoy_kind", e.target.value as FormState["decoy_kind"])}>
            {DECOY_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Label</label>
          <input className="input" required value={form.decoy_label} onChange={(e) => set("decoy_label", e.target.value)} />
        </div>
      </fieldset>

      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Verdict &amp; copy</legend>
        <label className="radio">
          <input type="checkbox" checked={form.should_reject} onChange={(e) => set("should_reject", e.target.checked)} />
          <span className="dot" /> Should be rejected (this post is actually bad)
        </label>
        <div className="field">
          <label>Boss hint (shown when the player opens the phone)</label>
          <textarea className="input" required value={form.boss_hint} onChange={(e) => set("boss_hint", e.target.value)} />
        </div>
        <div className="field">
          <label>Runs on (Field Guide: &quot;runs on ___&quot;)</label>
          <input className="input" required value={form.runs_on} onChange={(e) => set("runs_on", e.target.value)} />
        </div>
        <div className="field">
          <label>Track (Aftermath: &quot;right about ___ in 10&quot;)</label>
          <input className="input" required value={form.track} onChange={(e) => set("track", e.target.value)} />
        </div>
        <div className="field">
          <label>Tell (Field Guide description)</label>
          <textarea className="input" required value={form.tell} onChange={(e) => set("tell", e.target.value)} />
        </div>
      </fieldset>

      <fieldset style={{ border: "1px solid var(--color-divider)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <legend style={{ fontSize: 12, fontWeight: 700, padding: "0 6px" }}>Publishing</legend>
        <label className="radio">
          <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
          <span className="dot" /> Active (eligible to appear in runs)
        </label>
        <div className="field">
          <label>Sort order (lower appears first when picking rounds)</label>
          <input className="input" type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
        </div>
      </fieldset>

      {error && <div style={{ fontSize: 13, color: "var(--color-accent-700)" }}>{error}</div>}

      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <button className="btn btn-primary" type="submit" disabled={saving || uploading} style={{ height: 44, paddingInline: 24 }}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create card"}
        </button>
        {isEdit && (
          <button type="button" className="btn btn-secondary" onClick={handleDelete} disabled={deleting} style={{ height: 44 }}>
            {deleting ? "Deleting…" : "Delete permanently"}
          </button>
        )}
      </div>
    </form>
  );
}
