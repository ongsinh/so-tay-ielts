// Nạp 41 chặng (G1, G2, G3, G5, G6, G8) và 20 bản đồ của module Game. Chạy lại an toàn: cập nhật nội dung, giữ trạng thái ẩn hay hiện do quản trị chọn.
import { readFileSync } from "node:fs";
import { closeDb, q, tx } from "../src/lib/db";
import { find, path, type ExtraItem, type Gram, type OrderItem, type Word } from "../src/lib/game/engine";

const dir = new URL("../db/content/game/", import.meta.url), read = (f: string) => JSON.parse(readFileSync(new URL(f, dir), "utf8"));
type RawSet = { id: string; book: string; no: number; units: string; topic_en: string; topic_vi: string; grammar_vi: string; words: Word[]; grammar: Gram[] };
const sets: RawSet[] = read("destination.json"), maps: { id: string; rows: string[] }[] = read("game3-maps.json"), images: Record<string, string> = read("images.json");
const errs: string[] = [];
for (const s of sets) {
  if (!/^(B1|B2|C)$/.test(s.book) || s.words.length < 12 || s.grammar.length < 6) errs.push(`${s.id}: thiếu mục từ hoặc câu ngữ pháp`);
  const vi = new Set<string>();
  for (const w of s.words) {
    if (vi.has(w.vi)) errs.push(`${w.id}: trùng nghĩa tiếng Việt trong chặng (ND-12)`); vi.add(w.vi);
    if (!w.sentence.includes("____") || w.distractors.length !== 3) errs.push(`${w.id}: câu điền từ chưa đúng mẫu`);
    if ((w.q19.match(/_/g) ?? []).length !== w.q19_answer.length) errs.push(`${w.id}: Q19 không khớp số chữ cái`);
    if (w.image && !images[w.image]) errs.push(`${w.id}: thiếu hình ${w.image}`);
    w.image = w.image ? images[w.image] : null;
    w.audio = w.audio.replace(/^audio\/words\//, "/game/words/");
  }
  for (const g of s.grammar) if (!g.stem.includes("____") || g.distractors.length !== 3 || !g.explain_vi) errs.push(`${g.id}: câu ngữ pháp chưa đúng mẫu`);
}
// Phần 2 (G5, G8): kiểm tra như UC-12 bước 4
type Part2 = { id: string; g5: OrderItem[]; g8: ExtraItem[] };
const part2: Part2[] = read("game-5-6-8.json"), byId = new Map(sets.map((s) => [s.id, s]));
for (const s of part2) {
  if (!byId.has(s.id)) { errs.push(`${s.id}: chặng không có trong destination.json`); continue; }
  if (s.g5.length < 10 || s.g8.length < 10) errs.push(`${s.id}: cần ít nhất 10 câu ghép và 10 từ thừa chữ cái`);
  for (const it of s.g5) {
    const n = it.pieces.length;
    if (n < 4 || n > 6 || new Set(it.pieces).size !== n) errs.push(`${it.id}: G5 cần 4 đến 6 mảnh, không trùng nhau`);
    if (!it.accepted_orders.length || it.accepted_orders.some((o) => o.length !== n || new Set(o).size !== n || o.some((k) => k < 0 || k >= n))) errs.push(`${it.id}: thứ tự được chấp nhận không hợp lệ`);
    if (it.pieces.join(" ") !== it.sentence) errs.push(`${it.id}: ghép mảnh theo thứ tự gốc không ra câu đầy đủ`);
    it.audio = it.audio.replace(/^audio\/sentences\//, "/game/sentences/");
  }
  for (const it of s.g8) {
    const at = it.position - 1, rest = [...it.shown].filter((_, k) => k !== at).join("");
    if (it.shown[at] !== it.extra || rest !== it.answer) errs.push(`${it.id}: G8 bỏ chữ thừa không ra từ đúng`);
    if (at === 0) errs.push(`${it.id}: TC-04 không chèn vào đầu từ`);
    if (it.shown[at - 1] === it.extra || it.shown[at + 1] === it.extra) errs.push(`${it.id}: TC-03 chữ chèn giống chữ đứng cạnh`);
    if (/\s/.test(it.shown) || /\s/.test(it.answer)) errs.push(`${it.id}: TC-05 chỉ dùng từ đơn`);
    if (it.image && !images[it.image]) errs.push(`${it.id}: thiếu hình ${it.image}`);
    it.image = it.image ? images[it.image] : null;
    it.audio = it.audio.replace(/^audio\/words\//, "/game/words/");
  }
}
// MAP-01, MAP-04: lưới 8x8, đủ 10 ô "?", mọi ô cỏ và ô "?" tới được từ điểm xuất phát
for (const m of maps) {
  const all = m.rows.join("");
  if (m.rows.length !== 8 || m.rows.some((r) => r.length !== 8) || (all.match(/\?/g) ?? []).length !== 10 || (all.match(/S/g) ?? []).length !== 1 || (all.match(/H/g) ?? []).length !== 1) { errs.push(`${m.id}: bản đồ sai kích thước hoặc số ô`); continue; }
  const S = find(m.rows, "S");
  m.rows.forEach((r, i) => [...r].forEach((ch, j) => { if (ch !== "#" && !path(m.rows, { cells: {} }, S, [i, j], true)) errs.push(`${m.id}: ô ${i},${j} không tới được`); }));
}
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
await tx(async (c) => {
  await q(`insert into gm_sets(id,book,no,units,topic_en,topic_vi,grammar_vi,words,grammar)
    select id,book,no,units,topic_en,topic_vi,grammar_vi,words,grammar from jsonb_to_recordset($1::jsonb) x(id text,book text,no int,units text,topic_en text,topic_vi text,grammar_vi text,words jsonb,grammar jsonb)
    on conflict(id) do update set book=excluded.book,no=excluded.no,units=excluded.units,topic_en=excluded.topic_en,topic_vi=excluded.topic_vi,grammar_vi=excluded.grammar_vi,words=excluded.words,grammar=excluded.grammar,updated_at=now()`, [JSON.stringify(sets)], c);
  await q(`update gm_sets s set g5=x.g5,g8=x.g8,updated_at=now() from jsonb_to_recordset($1::jsonb) x(id text,g5 jsonb,g8 jsonb) where s.id=x.id`, [JSON.stringify(part2.map(({ id, g5, g8 }) => ({ id, g5, g8 })))], c);
  await q(`insert into gm_maps(id,rows) select id,array(select jsonb_array_elements_text(rows)) from jsonb_to_recordset($1::jsonb) x(id text,rows jsonb) on conflict(id) do update set rows=excluded.rows`, [JSON.stringify(maps)], c);
});
const n = await q("select (select count(*) from gm_sets)::int sets,(select count(*) from gm_maps)::int maps,(select sum(jsonb_array_length(g5)) from gm_sets)::int g5,(select sum(jsonb_array_length(g8)) from gm_sets)::int g8");
console.log("Đã nạp game:", n[0]);
await closeDb();
