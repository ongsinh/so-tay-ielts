"use client";
import { Bell, BellOff, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { call, setAccent, speak } from "@/lib/client";
import type { Prefs } from "@/lib/vocab/server";
import { useApp } from "../ClientRoot";
import { Consent } from "./Add";

type Num = "new_per_day" | "review_per_day" | "batch";
export function StudyPrefs({ p, voice }: { p: Prefs; voice: "uk" | "us" }) {
  const { toast } = useApp(), r = useRouter(), [v, setV] = useState({ new_per_day: p.new_per_day, review_per_day: p.review_per_day, batch: p.batch, voice }), [busy, setBusy] = useState(false);
  const sel = (k: Num, label: string, opts: number[], hint: string) => <label className="lab">{label}<select className="input select" value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })}>{[...new Set([...opts, v[k]])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} từ</option>)}</select><span className="t-small">{hint}</span></label>;
  return <form className="card stack" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await call("/api/tu-vung/cai-dat", v); setAccent(v.voice); toast("Đã lưu cài đặt."); r.refresh(); } catch (x) { toast((x as Error).message, true); } setBusy(false); }}>
    <h2 className="t-h2">Nhịp học và giọng đọc</h2>
    <div className="trio">{sel("new_per_day", "Từ mới khi ôn", [0, 5, 10, 15, 20, 30], "Từ mới lưu trong kho được đưa vào ôn mỗi ngày")}{sel("review_per_day", "Từ ôn tối đa", [20, 40, 60, 100, 200], "Số từ đến hạn hỏi lại mỗi ngày")}{sel("batch", "Mỗi lượt học bộ từ", [4, 6, 8, 10, 12], "Số từ mới trong một lượt")}</div>
    <div className="lab">Giọng phát âm
      <div className="options" role="radiogroup" aria-label="Giọng phát âm">{([["uk", "Anh-Anh"], ["us", "Anh-Mỹ"]] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={v.voice === k} className="option" onClick={() => { setV({ ...v, voice: k }); speak("Practice makes perfect", k); }}><span className="option__icon"><Volume2 size={19} /></span><span><span className="option__title">{l}</span><br /><span className="option__desc">Bấm để nghe thử</span></span></button>)}</div>
      <span className="t-small">Giọng đọc do trình duyệt của bạn cung cấp. Máy chưa cài giọng đã chọn thì sẽ nghe giọng tiếng Anh mặc định.</span></div>
    <button className="btn btn--primary" style={{ justifySelf: "start" }} disabled={busy}>Lưu cài đặt</button>
  </form>;
}

export function AiConsent({ on }: { on: boolean }) {
  const { toast } = useApp(), [v, setV] = useState(on), [ask, setAsk] = useState(false);
  async function toggle() {
    if (!v) return setAsk(true);
    try { await call("/api/tu-vung/dong-y", { ok: false }); setV(false); toast("Đã rút lại đồng ý. Web sẽ không gửi gì cho AI nữa."); } catch (e) { toast((e as Error).message, true); }
  }
  return <section className="card stack-s" id="ai"><h2 className="t-h2">Quyền riêng tư với AI</h2><p>{v ? "Bạn đang cho phép gửi chủ đề, đoạn văn, ảnh và câu tự đặt tới Google Gemini." : "Tính năng AI của mục Từ vựng đang tắt. Không có nội dung nào được gửi đi."}</p>
    <button className={`btn ${v ? "btn--soft" : "btn--accent"}`} style={{ justifySelf: "start" }} onClick={toggle}>{v ? "Rút lại đồng ý" : "Xem và đồng ý"}</button><Consent open={ask} onClose={() => setAsk(false)} onOk={() => { setV(true); setAsk(false); toast("Đã bật tính năng AI."); }} /></section>;
}

const bytes = (s: string) => Uint8Array.from(atob((s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const current = async () => (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
/** UC-10: nhắc học theo giờ, chỉ gửi khi hôm đó chưa học. Giờ gắn với từng thiết bị. */
export function Reminder({ vapid, hours }: { vapid: string; hours: { endpoint: string; hour: number }[] }) {
  const { toast } = useApp(), [st, setSt] = useState<"load" | "no" | "ios" | "blocked" | "off" | "on">("load"), [hour, setHour] = useState(20), [ep, setEp] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    void (async () => {
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches;
      if (!vapid || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setSt(ios ? "ios" : "no");
      if (Notification.permission === "denied") return setSt("blocked");
      const s = await current(), h = s && hours.find((x) => x.endpoint === s.endpoint);
      if (h) { setEp(h.endpoint); setHour(h.hour); setSt("on"); } else setSt("off");
    })().catch(() => setSt("no"));
  }, [vapid, hours]);
  async function act(f: () => Promise<void>) { setBusy(true); try { await f(); } catch (e) { toast((e as Error).message || "Trình duyệt không bật được thông báo.", true); } setBusy(false); }
  const on = (h: number) => act(async () => {
    const perm = await Notification.requestPermission(); if (perm !== "granted") return setSt(perm === "denied" ? "blocked" : "off");
    await navigator.serviceWorker.register("/sw.js"); const reg = await navigator.serviceWorker.ready;
    const s = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(vapid) })), j = s.toJSON();
    await call("/api/tu-vung/nhac", { endpoint: s.endpoint, p256dh: j.keys!.p256dh, auth: j.keys!.auth, hour: h }); setEp(s.endpoint); setSt("on"); toast(`Sẽ nhắc khoảng ${h} giờ những ngày bạn chưa học.`);
  });
  const off = () => act(async () => { await call("/api/tu-vung/tat-nhac", { endpoint: ep }); await (await current())?.unsubscribe(); setSt("off"); toast("Đã tắt nhắc học trên thiết bị này."); });
  return <section className="card stack-s" id="nhac"><h2 className="t-h2">Nhắc học</h2><p>Mỗi ngày một thông báo trên thiết bị này, kể cả khi đã đóng trang. Ngày nào đã học thì không nhắc.</p>
    {st === "no" && <p className="msg msg--info">Trình duyệt này chưa hỗ trợ thông báo. Hãy thử Chrome, Edge hoặc Firefox.</p>}
    {st === "blocked" && <p className="msg msg--info">Bạn đã chặn thông báo của trang này. Mở biểu tượng cạnh thanh địa chỉ, cho phép Thông báo rồi tải lại trang.</p>}
    {st === "ios" && <p className="msg msg--info">Trên iPhone, iPad: bấm Chia sẻ, chọn “Thêm vào MH chính”, mở web từ biểu tượng đó rồi quay lại đây để bật nhắc.</p>}
    {(st === "on" || st === "off") && <>
      <label className="lab" style={{ maxWidth: 220 }}>Giờ nhắc<select className="input select" value={hour} disabled={busy} onChange={(e) => { const h = Number(e.target.value); setHour(h); if (st === "on") void on(h); }}>{Array.from({ length: 17 }, (_, i) => i + 6).map((h) => <option key={h} value={h}>{h} giờ</option>)}</select></label>
      <p className="t-small">Thông báo có thể tới muộn hơn giờ đã chọn, trong vòng một tiếng.</p>
      <div className="row wrap">{st === "off" ? <button className="btn btn--accent" disabled={busy} onClick={() => on(hour)}><Bell size={18} />Bật nhắc học</button>
        : <><button className="btn btn--soft" disabled={busy} onClick={() => act(async () => { await call("/api/tu-vung/thu-nhac", { endpoint: ep }); toast("Đã gửi thông báo thử."); })}><Bell size={18} />Gửi thử</button><button className="btn btn--soft" disabled={busy} onClick={off}><BellOff size={18} />Tắt nhắc</button></>}</div></>}
  </section>;
}
