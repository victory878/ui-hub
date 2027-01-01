export type ClassValue = string | number | false | null | undefined | ClassValue[] | { [k: string]: boolean | undefined | null };

/** join class names; tailwind-free, zero deps */
export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  const walk = (v: ClassValue) => {
    if (!v && v !== 0) return;
    if (typeof v === "string" || typeof v === "number") {
      out.push(String(v));
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (typeof v === "object") {
      for (const k of Object.keys(v)) if (v[k]) out.push(k);
    }
  };
  inputs.forEach(walk);
  return out.join(" ");
}
