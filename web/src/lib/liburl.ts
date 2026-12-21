export type Params = { q?: string; level?: string; topic?: string; channel?: string; sort?: string };
export const libUrl = (p: Params & { page?: number }) => {
  const u = new URLSearchParams({ view: "kho" });
  for (const [k, v] of Object.entries(p)) if (v) u.set(k, String(v));
  return `/video?${u}`;
};
