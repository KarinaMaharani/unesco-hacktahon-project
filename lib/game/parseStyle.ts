import type { CSSProperties } from "react";

/** Converts a "key:value;key2:value2" CSS string (as produced by the original
 * design prototype's computed style strings) into a React style object. */
export function parseStyle(css: string): CSSProperties {
  const out: Record<string, string> = {};
  css
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((decl) => {
      const idx = decl.indexOf(":");
      if (idx === -1) return;
      const rawKey = decl.slice(0, idx).trim();
      const value = decl.slice(idx + 1).trim();
      const key = rawKey.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      out[key] = value;
    });
  return out as CSSProperties;
}
