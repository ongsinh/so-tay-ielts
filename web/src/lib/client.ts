"use client";
// Gọi API + hàng đợi ngoại tuyến: tiến độ ghi khi mất mạng được giữ trên máy và gửi lại sau (BR-20).
type Job = { uid: string; url: string; body: unknown };
const KEY = "sti_queue";
const read = (): Job[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
const write = (j: Job[]) => { try { localStorage.setItem(KEY, JSON.stringify(j.slice(-500))); } catch { /* bộ nhớ đầy */ } };
let uid = "", flushing = false;

export class HttpError extends Error { constructor(public status: number, message: string, public data: Record<string, unknown>) { super(message); } }
export async function call<T = Record<string, unknown>>(url: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<T> {
  const r = await fetch(url, { method, headers: body === undefined ? undefined : { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new HttpError(r.status, j.error ?? "Có lỗi xảy ra. Thử lại sau ít phút.", j);
  return j as T;
}
const retryable = (e: unknown) => !(e instanceof HttpError) || e.status >= 500 || e.status === 429;
/** Gửi tiến độ; trả null nếu đã xếp vào hàng đợi. */
export async function save<T>(url: string, body: unknown): Promise<T | null> {
  try { const r = await call<T>(url, body); void flush(); return r; }
  catch (e) { if (!retryable(e)) throw e; write([...read(), { uid, url, body }]); window.dispatchEvent(new Event("sti-queue")); return null; }
}
export const pending = () => read().filter((j) => j.uid === uid).length;
export async function flush() {
  if (flushing || !uid) return;
  flushing = true;
  try {
    for (;;) {
      const all = read(), i = all.findIndex((j) => j.uid === uid);
      if (i < 0) break;
      try { await call(all[i].url, all[i].body); } catch (e) { if (retryable(e)) break; }
      const now = read(), k = now.findIndex((j) => JSON.stringify(j) === JSON.stringify(all[i]));
      if (k >= 0) now.splice(k, 1);
      write(now);
    }
  } finally { flushing = false; window.dispatchEvent(new Event("sti-queue")); }
}
export function startQueue(userId: string) {
  uid = userId;
  void flush();
  const on = () => void flush();
  window.addEventListener("online", on);
  return () => window.removeEventListener("online", on);
}
let accent: "uk" | "us" = "uk";
export const setAccent = (v: "uk" | "us") => { accent = v; };
/** Đọc bằng giọng đã chọn trong Cài đặt (mặc định Anh-Anh, BR-12). */
export function speak(text: string, as = accent) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text), lang = as === "uk" ? "en-GB" : "en-US", v = speechSynthesis.getVoices().find((x) => x.lang.replace("_", "-") === lang);
  u.lang = lang; u.rate = 0.9; if (v) u.voice = v;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
/** Gọi API trả về từng dòng JSON: báo bước đang làm qua `onStep`, trả về `result` hoặc ném lỗi. */
export async function callStream<T>(url: string, body: unknown, onStep: (s: { step: string; done?: number; total?: number }) => void): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok || !r.body) { const j = await r.json().catch(() => ({})); throw new HttpError(r.status, j.error ?? "Có lỗi xảy ra. Thử lại sau ít phút.", j); }
  const rd = r.body.pipeThrough(new TextDecoderStream()).getReader();
  for (let buf = ""; ;) {
    const { done, value } = await rd.read();
    if (done) break;
    const lines = (buf + value).split("\n");
    buf = lines.pop()!;
    for (const l of lines.filter(Boolean)) {
      const x = JSON.parse(l);
      if (x.result) return x.result as T;
      if (x.error) throw new HttpError(x.status, x.error, x);
      onStep(x);
    }
  }
  throw new Error("Kết nối bị ngắt giữa chừng. Bài học có thể vẫn đang được tạo: chờ 1–2 phút rồi tải lại trang này.");
}
