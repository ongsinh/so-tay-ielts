"use client";
import { Download, FolderPlus, ListPlus, Pencil, Play, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { call } from "@/lib/client";
import type { MyList, StoreWord } from "@/lib/vocab/server";
import { Dialog, useApp } from "../ClientRoot";
import { Empty, Ipa, LevelChip, Say, WordBody } from "./ui";

const SRC: Record<string, string> = { video: "Video", dictionary: "Từ điển", set: "Bộ từ", lesson: "Bài học", manual: "Tự thêm", file: "Nhập tệp", ai: "AI gợi ý", game: "Game" };
const LV = [["", "Mọi mức"], ["due", "Cần ôn"], ["0", "Mới"], ["1", "Đang học"], ["on", "Đang ôn"], ["5", "Đã thuộc"]] as const;

export function Store({ words, lists, list, ai }: { words: StoreWord[]; lists: MyList[]; list: MyList | null; ai: boolean }) {
  const r = useRouter(), { toast } = useApp();
  const [f, setF] = useState(""), [lv, setLv] = useState(""), [show, setShow] = useState(50), [sel, setSel] = useState<Set<number>>(new Set());
  const [open, setOpen] = useState<number | null>(null), [dlg, setDlg] = useState<"new" | "rename" | "delete" | "add" | null>(null), [busy, setBusy] = useState(false);
  const all = useMemo(() => words.filter((w) => (!list || w.lists.includes(list.id)) && (!lv || (lv === "due" ? w.due : lv === "on" ? w.box > 1 && w.box < 5 : w.box === Number(lv))) && `${w.word} ${w.meaning}`.toLowerCase().includes(f.trim().toLowerCase())), [words, list, lv, f]);
  const cur = words.find((w) => w.id === open), picked = all.filter((w) => sel.has(w.id)).map((w) => w.id);

  async function run<T>(p: () => Promise<T>, ok: string | ((x: T) => void)) {
    setBusy(true);
    try { const x = await p(); if (typeof ok === "string") toast(ok); else ok(x); setDlg(null); r.refresh(); return true; }
    catch (e) { toast((e as Error).message, true); return false; }
    finally { setBusy(false); }
  }
  const edit = (b: object) => call<{ id: number }>("/api/tu-vung/danh-sach", b);
  const clear = (ok: boolean) => { if (ok) setSel(new Set()); };
  /** BR-10: xoá xong hiện nút Hoàn tác, khôi phục đúng lịch ôn cũ. */
  const del = (ids: number[], label: string) => run(() => call<{ ids: number[] }>("/api/tu-vung/xoa", { ids }), (x) => {
    setSel(new Set()); setOpen(null);
    toast(`Đã xoá ${label}`, false, { label: "Hoàn tác", run: () => void run(() => call("/api/tu-vung/hoan-tac", { ids: x.ids }), "Đã khôi phục, lịch ôn giữ nguyên.") });
  });
  const name = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return String(new FormData(e.currentTarget).get("name")).trim(); };

  return <div className="lesson store">
    <aside className="lesson__side stack-s" aria-label="Danh sách của tôi">
      <section className="card stack-s">
        <div className="row between"><h2 className="t-h3">Danh sách</h2><button className="btn btn--soft btn--sm" onClick={() => setDlg("new")}><FolderPlus size={17} />Tạo</button></div>
        <nav className="toc">
          <Link href="/tu-vung/kho" aria-current={!list ? "page" : undefined}><span className="grow">Tất cả từ</span><span className="num t-small">{words.length}</span></Link>
          {lists.map((l) => <Link key={l.id} href={`/tu-vung/kho?ds=${l.id}`} aria-current={list?.id === l.id ? "page" : undefined}><span className="grow">{l.name}</span>{l.due > 0 && <span className="count" title="từ đến hạn">{l.due}</span>}<span className="num t-small">{l.n}</span></Link>)}
        </nav>
        {!lists.length && <p className="t-small">Tạo danh sách để gom từ theo bài đọc, đề viết hoặc chủ đề của riêng bạn.</p>}
      </section>
    </aside>

    <section className="card stack-s">
      <div className="row between wrap">
        <h2 className="t-h2">{list ? list.name : "Tất cả từ"} <span className="t-muted num">({all.length})</span></h2>
        <div className="row wrap" style={{ gap: 6 }}>
          {all.length > 0 && <Link href={`/tu-vung/on?pham-vi=all${list ? `&ds=${list.id}` : ""}`} className="btn btn--primary btn--sm"><Play size={16} />{list ? "Luyện danh sách" : "Luyện tự do"}</Link>}
          {words.length > 0 && <a className="btn btn--soft btn--sm" href={`/api/tu-vung/xuat${list ? `?ds=${list.id}` : ""}`} download><Download size={16} />Xuất CSV</a>}
          {list && <><button className="btn btn--icon" aria-label="Đổi tên danh sách" onClick={() => setDlg("rename")}><Pencil size={17} /></button><button className="btn btn--icon" aria-label="Xoá danh sách" onClick={() => setDlg("delete")}><Trash2 size={17} /></button></>}
        </div>
      </div>
      <div className="row wrap">
        <div className="field search"><Search className="field__icon" /><input className="input" value={f} onChange={(e) => { setF(e.target.value); setShow(50); }} placeholder="Tìm từ hoặc nghĩa…" aria-label="Tìm trong kho từ" /></div>
        <select className="input select" style={{ width: 150 }} value={lv} onChange={(e) => { setLv(e.target.value); setShow(50); }} aria-label="Lọc theo mức thuộc">{LV.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </div>
      {all.length > 0 && <div className="row wrap bulk">
        <label className="check"><input type="checkbox" checked={picked.length === all.length} onChange={(e) => setSel(e.target.checked ? new Set(all.map((w) => w.id)) : new Set())} /><b>{picked.length ? `Đã chọn ${picked.length} từ` : "Chọn tất cả"}</b></label>
        {picked.length > 0 && <>
          <button className="btn btn--soft btn--sm" onClick={() => setDlg("add")}><ListPlus size={17} />Thêm vào danh sách</button>
          {list && <button className="btn btn--soft btn--sm" disabled={busy} onClick={() => run(() => edit({ op: "out", id: list.id, words: picked }), `Đã bỏ ${picked.length} từ khỏi danh sách. Từ vẫn ở trong kho.`).then(clear)}>Bỏ khỏi danh sách</button>}
          <button className="btn btn--soft btn--sm danger" disabled={busy} onClick={() => del(picked, `${picked.length} từ`)}><Trash2 size={16} />Xoá</button>
        </>}
      </div>}
      {all.length ? <ul className="list words-l">{all.slice(0, show).map((w) => <li key={w.id}>
          <input type="checkbox" aria-label={`Chọn ${w.word}`} checked={sel.has(w.id)} onChange={() => setSel((s) => { const n = new Set(s); if (!n.delete(w.id)) n.add(w.id); return n; })} />
          <Say word={w.word} />
          <button className="grow wl__b" onClick={() => setOpen(w.id)}><span><b lang="en">{w.word}</b> {(w.ipa_uk || w.ipa) && <span className="t-muted">/{w.ipa_uk || w.ipa}/</span>}</span><span className="wl__m">{w.meaning || "Chưa ghi nghĩa"}</span></button>
          <LevelChip box={w.box} due={w.due} days={w.days} />
        </li>)}</ul>
        : words.length ? <Empty title="Không có từ nào khớp" text={list && !f && !lv ? "Danh sách này đang trống. Chọn từ trong “Tất cả từ” rồi bấm Thêm vào danh sách." : "Thử từ khoá hoặc mức khác."} />
          : <Empty title="Kho từ đang trống" text="Học một bộ từ, lưu từ khi xem video hoặc tự thêm danh sách của bạn." href="/tu-vung/bo" cta="Chọn bộ từ" />}
      {all.length > show && <button className="btn btn--soft" style={{ justifySelf: "center" }} onClick={() => setShow(show + 100)}>Xem thêm {Math.min(100, all.length - show)} từ</button>}
    </section>

    <Dialog open={Boolean(cur)} onClose={() => setOpen(null)} title={cur?.word ?? ""} wide>{cur && <Detail key={cur.id} w={cur} lists={lists} ai={ai} busy={busy} onSave={(meaning, context) => run(() => call("/api/tu-vung/sua", { id: cur.id, meaning, context }), "Đã lưu.")} onDelete={() => del([cur.id], `“${cur.word}”`)} />}</Dialog>
    <Dialog open={dlg === "new" || dlg === "rename"} onClose={() => setDlg(null)} title={dlg === "new" ? "Tạo danh sách" : "Đổi tên danh sách"}>
      <form className="form" onSubmit={(e) => { const n = name(e), make = dlg === "new"; if (n) void run(() => edit(make ? { op: "create", name: n } : { op: "rename", id: list!.id, name: n }), (x) => { toast(make ? `Đã tạo “${n}”.` : "Đã đổi tên."); if (make) r.push(`/tu-vung/kho?ds=${x.id}`); }); }}>
        <label>Tên danh sách<input className="input" name="name" autoFocus maxLength={80} required defaultValue={dlg === "rename" ? list?.name : ""} placeholder="Ví dụ: Cambridge 18 Test 2" /></label><button className="btn btn--primary" disabled={busy}>Lưu</button>
      </form>
    </Dialog>
    <Dialog open={dlg === "delete"} onClose={() => setDlg(null)} title={`Xoá danh sách “${list?.name}”?`}>
      <p>Chỉ xoá danh sách. {list?.n} từ bên trong vẫn ở trong kho và giữ nguyên lịch ôn.</p>
      <div className="dialog__foot"><button className="btn btn--soft" onClick={() => setDlg(null)}>Huỷ</button><button className="btn btn--danger" disabled={busy} onClick={() => run(() => edit({ op: "delete", id: list!.id }), () => { toast("Đã xoá danh sách."); r.push("/tu-vung/kho"); })}>Xoá danh sách</button></div>
    </Dialog>
    <Dialog open={dlg === "add"} onClose={() => setDlg(null)} title={`Thêm ${picked.length} từ vào danh sách`}>
      <div className="stack-s">
        {lists.filter((l) => l.id !== list?.id).map((l) => <button key={l.id} className="exo exo--btn" disabled={busy} onClick={() => run(() => edit({ op: "add", id: l.id, words: picked }), `Đã thêm vào “${l.name}”.`).then(clear)}><span className="grow">{l.name}</span><span className="t-small">{l.n} từ</span></button>)}
        <form className="row" onSubmit={(e) => { const n = name(e); if (n) void run(() => edit({ op: "create", name: n, words: picked }), `Đã tạo “${n}” với ${picked.length} từ.`).then(clear); }}><input className="input" name="name" maxLength={80} placeholder="Hoặc nhập tên danh sách mới" aria-label="Tên danh sách mới" /><button className="btn btn--primary btn--sm" disabled={busy}>Tạo</button></form>
      </div>
    </Dialog>
  </div>;
}

type Checked = { used: boolean; correct: boolean; fixed: string; comment: string; better: string; left: number };
function Detail({ w, lists, ai, busy, onSave, onDelete }: { w: StoreWord; lists: MyList[]; ai: boolean; busy: boolean; onSave: (m: string, c: string) => Promise<boolean>; onDelete: () => void }) {
  const { toast } = useApp(), [edit, setEdit] = useState(!w.meaning), [text, setText] = useState(""), [res, setRes] = useState<Checked | null>(null), [wait, setWait] = useState(false);
  const mine = lists.filter((l) => w.lists.includes(l.id)), good = res?.used && res.correct;
  return <div className="stack">
    <div className="row wrap"><Ipa w={w} /><LevelChip box={w.box} due={w.due} days={w.days} />{w.cefr && <span className="chip">{w.cefr}</span>}</div>
    {edit ? <form className="form" onSubmit={async (e) => { e.preventDefault(); const d = new FormData(e.currentTarget); if (await onSave(String(d.get("m")).trim(), String(d.get("c")).trim())) setEdit(false); }}>
        <label>Nghĩa<input name="m" className="input" defaultValue={w.meaning} maxLength={400} autoFocus /></label><label>Câu ví dụ<input name="c" className="input" defaultValue={w.context} maxLength={400} lang="en" /></label>
        <div className="row"><button className="btn btn--primary btn--sm" disabled={busy}>Lưu</button><button type="button" className="btn btn--soft btn--sm" onClick={() => setEdit(false)}>Huỷ</button></div></form>
      : <div className="stack-s"><p><span className="t-small">{w.pos}</span> <b className="flip__m">{w.meaning || "Chưa ghi nghĩa"}</b> <button className="btn btn--link" onClick={() => setEdit(true)}>Sửa</button></p><WordBody w={w} /></div>}
    <p className="t-small">Nguồn: {SRC[w.source] ?? w.source}{w.slug && <> “<Link href={`/video/${w.slug}?mode=chill`}>{w.title}</Link>”</>} · Nhớ đúng {w.rights} lần, sai {w.wrongs} lần{mine.length > 0 && <> · Trong danh sách {mine.map((l) => l.name).join(", ")}</>}</p>
    <form className="stack-s wcheck" onSubmit={async (e) => { e.preventDefault(); setWait(true); setRes(null); try { setRes(await call<Checked>("/api/tu-vung/cham-cau", { id: w.id, text })); } catch (x) { toast((x as Error).message, true); } setWait(false); }}>
      <h3 className="t-h3">Tự đặt câu</h3>
      {ai ? <><textarea className="input" style={{ minHeight: 70 }} value={text} onChange={(e) => setText(e.target.value)} minLength={5} maxLength={400} required lang="en" placeholder={`Viết một câu tiếng Anh có từ “${w.word}”`} aria-label="Câu của bạn" /><button className="btn btn--accent btn--sm" style={{ justifySelf: "start" }} disabled={wait || text.trim().length < 5}>{wait ? "Đang chấm…" : "Nhờ AI nhận xét"}</button></>
        : <p className="t-small">AI có thể nhận xét câu bạn viết với từ này. <Link href="/tu-vung/cai-dat#ai"><b>Bật tính năng AI</b></Link></p>}
      {res && <div className={`msg ${good ? "msg--ok" : "msg--info"} stack-s`} aria-live="polite"><p>{res.comment}</p>{!good && <p>Câu đã sửa: <span lang="en">{res.fixed}</span></p>}{res.better && <p>Câu hay hơn: <span lang="en">{res.better}</span></p>}<p className="t-small">AI có thể nhận xét sai. Còn {res.left} lượt hôm nay.</p></div>}
    </form>
    <div className="dialog__foot" style={{ justifyContent: "space-between" }}><button className="btn btn--soft btn--sm danger" disabled={busy} onClick={onDelete}><Trash2 size={16} />Xoá khỏi kho</button><Link href={`/tu-dien?q=${encodeURIComponent(w.word)}`} className="btn btn--soft btn--sm">Mở từ điển</Link></div>
  </div>;
}
