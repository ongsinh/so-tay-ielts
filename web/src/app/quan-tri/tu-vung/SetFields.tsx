import type { AdminSet } from "@/lib/vocab/admin";
export function SetFields({ s }: { s?: AdminSet }) {
  return <>{s && <input type="hidden" name="id" value={s.id} />}<label>Tên tiếng Việt<input className="input" name="name" defaultValue={s?.name} required minLength={2} maxLength={80} /></label><label>Tên tiếng Anh<input className="input" name="name_en" defaultValue={s?.name_en} maxLength={80} lang="en" /></label>
    <div className="row wrap"><label>Nhóm<select className="input select" name="grp" defaultValue={s?.grp ?? "ielts"}><option value="ielts">Chủ đề IELTS</option><option value="academic">Học thuật</option><option value="b1">Bài học B1</option><option value="b2">Bài học B2</option><option value="other">Khác</option></select></label><label>Trình độ<select className="input select" name="cefr" defaultValue={s?.cefr ?? "B2"}>{["A2", "B1", "B2", "C1", "C2"].map((x) => <option key={x}>{x}</option>)}</select></label></div>
    <label>Giới thiệu ngắn<input className="input" name="note" defaultValue={s?.note} maxLength={400} /></label></>;
}
