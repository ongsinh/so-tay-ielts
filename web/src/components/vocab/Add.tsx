"use client";
import { FileUp, ImageUp, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { call } from "@/lib/client";
import type { Suggest } from "@/lib/vocab/ai";
import type { ImportRow, MyList } from "@/lib/vocab/server";
import { Dialog, useApp } from "../ClientRoot";

type Src = "manual" | "file" | "ai";
type Item = { word: string; pos?: string; ipa?: string; meaning: string; example?: string; extra?: object };
const flip = (s: Set<number>, i: number) => { const n = new Set(s); if (!n.delete(i)) n.add(i); return n; };

/** Chọn nơi lưu: danh sách có sẵn, danh sách mới, hoặc chỉ vào kho. */
function SaveBar({ lists, items, source, request, name, onSaved }: { lists: MyList[]; items: Item[]; source: Src; request?: number; name: string; onSaved: () => void }) {
  const { toast } = useApp(), [to, setTo] = useState("new"), [title, setTitle] = useState(name), [busy, setBusy] = useState(false), [done, setDone] = useState<{ list: number | null; added: number; kept: number } | null>(null);
  async function save() {
    setBusy(true);
    try { setDone(await call("/api/tu-vung/luu", { words: items, source, request, ...(to === "new" ? { newList: title.trim() } : to ? { list: Number(to) } : {}) })); }
    catch (e) { toast((e as Error).message, true); }
    setBusy(false);
  }
  if (done) return <div className="msg msg--ok row wrap" role="status"><span className="grow">Đã thêm {done.added} từ mới vào kho{done.kept > 0 && `, ${done.kept} từ đã có sẵn giữ nguyên lịch ôn`}.</span><button className="btn btn--soft btn--sm" onClick={onSaved}>Thêm tiếp</button><Link className="btn btn--primary btn--sm" href={done.list ? `/tu-vung/kho?ds=${done.list}` : "/tu-vung/kho"}>Mở danh sách</Link></div>;
  return <div className="savebar row wrap">
    <label className="lab">Lưu vào<select className="input select" value={to} onChange={(e) => setTo(e.target.value)}><option value="new">Danh sách mới</option><option value="">Chỉ lưu vào kho từ</option>{lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
    {to === "new" && <label className="lab grow">Tên danh sách<input className="input" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} /></label>}
    <button className="btn btn--primary" disabled={busy || !items.length || (to === "new" && !title.trim())} onClick={save}>{busy ? "Đang lưu…" : `Lưu ${items.length} từ`}</button>
  </div>;
}

const STATE = { ok: ["Sẽ thêm", "chip--success"], have: ["Đã có trong kho", ""], dup: ["Trùng dòng trên", "chip--warning"], unknown: ["Không có trong từ điển", "chip--warning"] } as const;
type Preview = { rows: ImportRow[]; bad: { line: number; text: string }[]; badCount: number; cut: boolean };
export function ImportWords({ lists }: { lists: MyList[] }) {
  const { toast } = useApp(), [text, setText] = useState(""), [file, setFile] = useState(""), [busy, setBusy] = useState(false), [p, setP] = useState<Preview | null>(null), [off, setOff] = useState<Set<number>>(new Set()), [mean, setMean] = useState<Record<number, string>>({});
  async function read(f?: File) {
    if (!f) return;
    if (/\.(xlsx?|docx?|pdf)$/i.test(f.name)) return toast("Chưa đọc được Excel, Word, PDF. Hãy chọn các ô rồi dán vào khung, hoặc lưu thành CSV UTF-8.", true);
    if (f.size > 500_000) return toast("Tệp lớn hơn 500 KB. Hãy tách nhỏ ra.", true);
    const b = new Uint8Array(await f.arrayBuffer()), enc = b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8";
    let t: string; try { t = new TextDecoder(enc, { fatal: true }).decode(b); } catch { t = new TextDecoder("windows-1258").decode(b); }
    setText(t); setFile(f.name); void preview(t);
  }
  async function preview(t = text) {
    setBusy(true);
    try { const x = await call<Preview>("/api/tu-vung/doc-tep", { text: t }); setP(x); setMean({}); setOff(new Set(x.rows.flatMap((r, i) => (r.state === "dup" || r.state === "unknown" ? [i] : [])))); }
    catch (e) { toast((e as Error).message, true); }
    setBusy(false);
  }
  const items = p ? p.rows.flatMap((r, i) => (off.has(i) ? [] : [{ word: r.word, pos: r.pos, ipa: r.ipa, meaning: mean[i] ?? r.meaning, example: r.example }])) : [];
  if (p) return <section className="card stack">
    <div className="row between wrap"><h2 className="t-h2">Xem lại {p.rows.length} dòng</h2><button className="btn btn--soft btn--sm" onClick={() => setP(null)}>Sửa danh sách</button></div>
    {p.cut && <p className="msg msg--info">Mỗi lần nhập tối đa 500 từ. Các dòng sau đã được bỏ qua.</p>}
    {p.badCount > 0 && <details className="msg msg--info"><summary>{p.badCount} dòng không đọc được</summary><ul>{p.bad.map((b) => <li key={b.line} className="t-small">Dòng {b.line}: {b.text}</li>)}</ul></details>}
    {p.rows.length ? <><div className="scroll"><table className="tb"><thead><tr><th><span className="sr">Chọn</span></th><th>Từ</th><th>Nghĩa</th><th>Trạng thái</th></tr></thead><tbody>{p.rows.map((r, i) => <tr key={i}>
        <td><input type="checkbox" aria-label={`Chọn ${r.word}`} checked={!off.has(i)} disabled={r.state === "dup"} onChange={() => setOff((s) => flip(s, i))} /></td>
        <td><b lang="en">{r.word}</b>{r.typed.toLowerCase() !== r.word.toLowerCase() && <span className="t-small"> từ “{r.typed}”</span>}</td>
        <td><input className="input" style={{ minWidth: 180 }} aria-label={`Nghĩa của ${r.word}`} maxLength={400} value={mean[i] ?? r.meaning} placeholder="Nhập nghĩa" onChange={(e) => setMean({ ...mean, [i]: e.target.value })} /></td>
        <td><span className={`chip ${STATE[r.state][1]}`}>{STATE[r.state][0]}</span></td></tr>)}</tbody></table></div>
      <SaveBar lists={lists} items={items} source={file ? "file" : "manual"} name={file.replace(/\.\w+$/, "") || `Từ ngày ${new Date().toLocaleDateString("vi-VN")}`} onSaved={() => { setP(null); setText(""); setFile(""); }} /></>
      : <p>Không đọc được từ tiếng Anh nào. Hãy kiểm tra lại định dạng.</p>}
  </section>;
  return <section className="card stack">
    <div className="stack-s"><h2 className="t-h2">Gõ, dán hoặc chọn tệp</h2><p>Mỗi dòng một từ. Muốn tự ghi nghĩa và ví dụ thì ngăn cách bằng dấu phẩy, tab hoặc “ - ”. Dán thẳng các ô từ Excel cũng được. Dạng đã chia như “children” được đưa về từ gốc.</p></div>
    <textarea className="input" rows={9} value={text} onChange={(e) => { setText(e.target.value); setFile(""); }} aria-label="Danh sách từ" lang="en" placeholder={"afford\ncarbon footprint, lượng khí thải\nurban\tthuộc đô thị\tUrban areas are growing fast."} />
    <div className="row wrap"><button className="btn btn--primary" disabled={busy || !text.trim()} onClick={() => preview()}>{busy ? "Đang đọc…" : "Xem trước"}</button>
      <label className="btn btn--outline"><FileUp size={18} />Chọn tệp CSV, TXT<input type="file" className="sr" accept=".csv,.txt,.tsv,text/plain,text/csv" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} /></label><span className="t-small">Tối đa 500 từ mỗi lần</span></div>
  </section>;
}

/** BR-07: thu nhỏ và vẽ lại ảnh ngay trên máy, bỏ luôn thông tin kèm theo ảnh, rồi mới gửi. */
async function shrink(f: File) {
  const b = await createImageBitmap(f), k = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close();
  return c.toDataURL("image/jpeg", 0.82);
}
const KIND = [["topic", "Chủ đề"], ["text", "Đoạn văn"], ["image", "Ảnh chụp"]] as const;
export function AiWords({ lists, consent, left }: { lists: MyList[]; consent: boolean; left: number }) {
  const { toast } = useApp(), [ok, setOk] = useState(consent), [ask, setAsk] = useState(false), [kind, setKind] = useState<"topic" | "text" | "image">("topic"), [topic, setTopic] = useState(""), [text, setText] = useState(""), [img, setImg] = useState(""), [count, setCount] = useState(10), [level, setLevel] = useState("B2");
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [rest, setRest] = useState(left), [r, setR] = useState<{ request: number; words: Suggest[] } | null>(null), [on, setOn] = useState<Set<number>>(new Set()), [mean, setMean] = useState<Record<number, string>>({}), go = useRef(false);
  const ready = kind === "topic" ? topic.trim().length > 1 : kind === "text" ? text.trim().length >= 40 : Boolean(img);
  async function run() {
    setBusy(true); setErr("");
    try {
      const x = await call<{ request: number; words: Suggest[]; left: number }>("/api/tu-vung/tao-ai", { kind, count, level, ...(kind === "image" ? { image: img.split(",")[1] } : { text: kind === "topic" ? topic : text }) });
      setR(x); setRest(x.left); setMean({}); setOn(new Set(x.words.flatMap((w, i) => (w.have ? [] : [i]))));
    } catch (e) { setErr((e as Error).message || "Không gọi được AI. Kiểm tra mạng rồi thử lại."); }
    setBusy(false);
  }
  const items = r ? r.words.flatMap((w, i) => (on.has(i) ? [{ word: w.word, pos: w.pos, ipa: w.ipa, meaning: mean[i] ?? w.meaning, example: w.example, extra: { example_vi: w.example_vi, level: w.level, collocations: w.collocations, synonyms: w.synonyms } }] : [])) : [];
  if (r) return <section className="card stack">
    <div className="row between wrap"><h2 className="t-h2">AI gợi ý {r.words.length} từ</h2><button className="btn btn--soft btn--sm" onClick={() => setR(null)}>Tạo bộ khác</button></div>
    <p className="msg msg--info">AI có thể sai. Hãy xem lại nghĩa và bỏ chọn từ bạn không cần; chỉ từ được chọn mới lưu vào kho.{r.words.length < count && ` Lần này AI chỉ tìm được ${r.words.length} trong ${count} từ.`}</p>
    <ul className="list">{r.words.map((w, i) => <li key={w.word} className="sug"><input type="checkbox" checked={on.has(i)} aria-label={`Chọn ${w.word}`} onChange={() => setOn((s) => flip(s, i))} />
      <div className="grow stack-s" style={{ gap: 6 }}><p><b className="vocab__w" lang="en">{w.word}</b> {w.ipa && <span className="t-muted">/{w.ipa}/</span>} <span className="t-small">{w.pos} · {w.level}</span>{w.have && <span className="chip" style={{ marginLeft: 8 }}>Đã có trong kho</span>}</p>
        <input className="input" value={mean[i] ?? w.meaning} maxLength={400} aria-label={`Nghĩa của ${w.word}`} onChange={(e) => setMean({ ...mean, [i]: e.target.value })} /><p className="t-small"><span lang="en">{w.example}</span> {w.example_vi}</p>{w.collocations.length > 0 && <p className="t-small" lang="en">{w.collocations.join(" · ")}</p>}</div></li>)}</ul>
    <SaveBar lists={lists} items={items} source="ai" request={r.request} name={(kind === "topic" ? topic.trim() : kind === "text" ? "Từ trong đoạn văn" : "Từ trong ảnh").slice(0, 80)} onSaved={() => { setR(null); setTopic(""); setText(""); setImg(""); }} />
  </section>;
  return <section className="card stack">
    <div className="row between wrap"><h2 className="t-h2">Tạo bộ từ bằng AI</h2><span className="chip">Còn {rest} lượt hôm nay</span></div>
    <div className="seg seg--scroll" role="tablist" aria-label="Nguồn">{KIND.map(([k, l]) => <button key={k} role="tab" aria-selected={kind === k} className="seg__item" onClick={() => { setKind(k); setErr(""); }}>{l}</button>)}</div>
    {kind === "topic" && <label className="lab">Chủ đề<input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} placeholder="Ví dụ: Renewable energy, Speaking Part 2 về một chuyến đi" /></label>}
    {kind === "text" && <label className="lab">Đoạn văn tiếng Anh<textarea className="input" rows={9} value={text} onChange={(e) => setText(e.target.value)} maxLength={6000} lang="en" placeholder="Dán một đoạn Reading, đề Writing hoặc bài mẫu (từ 40 ký tự)" /><span className="t-small num">{text.length}/6.000 ký tự</span></label>}
    {kind === "image" && <div className="stack-s"><label className="btn btn--outline" style={{ justifySelf: "start" }}><ImageUp size={18} />{img ? "Đổi ảnh" : "Chọn hoặc chụp ảnh"}<input type="file" accept="image/*" className="sr" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { setImg(await shrink(f)); } catch { toast("Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG.", true); } }} /></label>
      {img && <img src={img} alt="Ảnh sẽ gửi cho AI" className="aiimg" />}<p className="t-small">Ảnh được thu nhỏ ngay trên máy bạn trước khi gửi và không được lưu lại trên web.</p></div>}
    <div className="row wrap"><label className="lab">Số từ<select className="input select" value={count} onChange={(e) => setCount(Number(e.target.value))}>{[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      <label className="lab">Trình độ<select className="input select" value={level} onChange={(e) => setLevel(e.target.value)}><option value="B1">B1 (band 4–5)</option><option value="B2">B2 (band 5.5–6.5)</option><option value="C1">C1 (band 7–8)</option></select></label></div>
    {err && <p className="msg msg--err" role="alert">{err}</p>}{busy && <p className="t-small" role="status">Thường mất 5 đến 15 giây. Lúc Google đông người dùng có thể tới 1 phút, bạn cứ để trang mở.</p>}
    <button className="btn btn--primary" style={{ justifySelf: "start" }} disabled={busy || !ready || rest < 1} onClick={() => { if (ok) void run(); else { go.current = true; setAsk(true); } }}><Sparkles size={18} />{busy ? "AI đang chọn từ…" : rest < 1 ? "Hết lượt hôm nay" : "Tạo bộ từ"}</button>
    <Consent open={ask} onClose={() => { setAsk(false); go.current = false; }} onOk={() => { setOk(true); setAsk(false); if (go.current) void run(); go.current = false; }} />
  </section>;
}

/** BR-06: hỏi đồng ý trước lần gửi đầu tiên; từ chối thì không gửi gì. */
export function Consent({ open, onClose, onOk }: { open: boolean; onClose: () => void; onOk: () => void }) {
  const { toast } = useApp(), [busy, setBusy] = useState(false);
  return <Dialog open={open} onClose={onClose} title="Cho phép gửi nội dung cho AI?">
    <div className="stack-s"><p>Chủ đề, đoạn văn, ảnh hoặc câu bạn viết sẽ được gửi tới Google Gemini để chọn từ và nhận xét.</p>
      <ul className="bul"><li>Web không gửi kèm tên, email hay mã tài khoản của bạn.</li><li>Web không lưu ảnh và đoạn văn bạn gửi, chỉ đếm số lượt dùng.</li><li>Google có thể giữ và xem lại nội dung để cải thiện dịch vụ. Đừng gửi giấy tờ hay thông tin riêng tư.</li></ul><p className="t-small">Bạn rút lại được bất cứ lúc nào ở Từ vựng, mục Cài đặt.</p></div>
    <div className="dialog__foot"><button className="btn btn--soft" onClick={onClose}>Không đồng ý</button><button className="btn btn--primary" disabled={busy} onClick={async () => { setBusy(true); try { await call("/api/tu-vung/dong-y", { ok: true }); onOk(); } catch (e) { toast((e as Error).message, true); } setBusy(false); }}>Đồng ý</button></div>
  </Dialog>;
}
