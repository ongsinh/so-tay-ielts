export function parseYoutubeId(input: string): string | null {
  const s = input.trim();
  let u: URL;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, "");
  let id: string | null | undefined = null;
  if (host === "youtu.be") id = u.pathname.split("/")[1];
  else if (host === "youtube.com" || host === "youtube-nocookie.com")
    id = u.pathname === "/watch" ? u.searchParams.get("v") : u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}
export async function videoInfo(id: string): Promise<{ title: string; channel: string } | null> {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) return null; // video riêng tư, đã xoá hoặc không cho nhúng
  const j = await r.json();
  return { title: String(j.title ?? "").slice(0, 200), channel: String(j.author_name ?? "").slice(0, 120) };
}
