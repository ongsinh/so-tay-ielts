import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { act, build, find, init, mistakes, norm, path, type Plan, type Q, resultTitle, review, type SetData, type State, stop, view, wrongWords, xpOf } from "../src/lib/game/engine";

const sets: SetData[] = JSON.parse(readFileSync(new URL("../db/content/game/destination.json", import.meta.url), "utf8"));
const maps: { id: string; rows: string[] }[] = JSON.parse(readFileSync(new URL("../db/content/game/game3-maps.json", import.meta.url), "utf8"));
const B1 = sets.find((s) => s.id === "B1-03")!;
// Hành lang thẳng: S . ? ? ? ? ? H, còn lại là đá
const LINE = ["S.?????H", ...Array(7).fill("########")];
const right = (q: Q) => (q.k === "mcq" ? q.ans : q.k === "q19" ? q.ans : q.ans);
const wrongOf = (q: Q) => (q.k === "mcq" ? (q.ans + 1) % 4 : q.k === "q19" ? q.ans.map(() => "#") : "zzz");

test("G1: 10 câu gồm 5 từ vựng và 5 ngữ pháp, không trùng, trình duyệt không thấy đáp án (ND-11, NFR-02)", () => {
  for (let i = 0; i < 20; i++) {
    const p = build(1, B1, []) as Extract<Plan, { g: 1 }>;
    assert.equal(p.qs.length, 10);
    assert.equal(p.qs.filter((q) => q.kind === "vocab").length, 5);
    assert.equal(new Set(p.qs.map((q) => q.id)).size, 10);
    for (const q of p.qs) { assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4); assert.ok(q.ans >= 0); }
    const v = JSON.stringify(view(p, init(p)));
    assert.ok(!v.includes('"ans"') && !v.includes("explain"));
  }
});
test("G1: mỗi câu chỉ chấm một lần, không bỏ qua câu (BR-08, BR-09, G1-05)", () => {
  const p = build(1, B1, []) as Extract<Plan, { g: 1 }>;
  let s = init(p);
  const r = act(p, s, { type: "answer", i: 0, choice: p.qs[0].ans }); s = r.s;
  assert.equal(r.res.ok, true); assert.equal(s.score, 10);
  assert.throws(() => act(p, s, { type: "answer", i: 0, choice: p.qs[0].ans }));
  assert.throws(() => act(p, s, { type: "answer", i: 2, choice: 0 }));
  for (let i = 1; i < 10; i++) s = act(p, s, { type: "answer", i, choice: i < 5 ? p.qs[i].ans : (p.qs[i].ans + 1) % 4 }).s;
  assert.equal(s.end, "completed"); assert.equal(s.score, 50);
  assert.equal(review(p, s).length, 5); assert.equal(mistakes(p, s).length, 5);
  assert.equal(wrongWords(p, s).length, p.qs.slice(5).filter((q) => q.kind === "vocab").length); // câu ngữ pháp không vào kho từ
});
test("G2: sai, sai, đúng, sai, sai thì còn 'Sai liên tiếp: 2/3' và 10 điểm (AC-04)", () => {
  const p = build(2, B1, []) as Extract<Plan, { g: 2 }>;
  assert.equal(p.tiles.length, 20);
  const en = (w: number) => p.tiles.findIndex((t, i) => t.side === "en" && p.pair[i] === w), vi = (w: number) => p.tiles.findIndex((t, i) => t.side === "vi" && p.pair[i] === w);
  let s = init(p);
  const wrong = () => { s = act(p, s, { type: "pair", a: en(0), b: vi(1) }).s; };
  wrong(); wrong();
  s = act(p, s, { type: "pair", a: vi(2), b: en(2) }).s;
  assert.equal(s.streak, 0);
  wrong(); wrong();
  assert.equal(s.streak, 2); assert.equal(s.score, 10); assert.equal(s.end, null);
  assert.throws(() => act(p, s, { type: "pair", a: en(3), b: en(4) })); // cùng loại không tính sai (G2-07)
  assert.throws(() => act(p, s, { type: "pair", a: en(2), b: vi(2) })); // ô đã xoá
  wrong();
  assert.equal(s.end, "three_wrong"); assert.equal(s.score, 10);
  assert.ok(review(p, s).some((r) => r.explain === "Chưa ghép"));
});
test("G2: ghép hết 10 cặp được 100 điểm", () => {
  const p = build(2, B1, []) as Extract<Plan, { g: 2 }>;
  let s = init(p);
  for (let w = 0; w < 10; w++) s = act(p, s, { type: "pair", a: p.pair.indexOf(w), b: p.pair.lastIndexOf(w) }).s;
  assert.equal(s.end, "completed"); assert.equal(s.score, 100);
});
test("G3: đúng 3 câu rồi bị chặn hết đường thì được 30 điểm (AC-09)", () => {
  const p = { ...(build(3, B1, [LINE]) as Extract<Plan, { g: 3 }>) };
  assert.deepEqual(p.qs.map((q) => q.k).sort(), ["mcq", "mcq", "mcq", "mcq", "mcq", "q07", "q07", "q19", "q19", "q19"]);
  assert.equal(new Set(p.qs.map((q) => q.id)).size, 10);
  let s: State = init(p);
  assert.throws(() => act(p, s, { type: "open", cell: [0, 3], from: [0, 2] })); // chưa tới được
  for (let c = 2; c <= 4; c++) {
    s = act(p, s, { type: "open", cell: [0, c], from: [0, c - 1] }).s;
    s = act(p, s, { type: "reply", given: right(p.qs[s.idx]) }).s;
  }
  assert.equal(s.score, 30);
  s = act(p, s, { type: "open", cell: [0, 5], from: [0, 4] }).s;
  const r = act(p, s, { type: "reply", given: wrongOf(p.qs[s.idx]) });
  assert.equal(r.s.end, "no_path"); assert.equal(r.res.blocked, true); assert.equal(r.s.score, 30);
});
test("G3: tới lọ mật được trọn 100 điểm; điền từ bỏ khoảng trắng và hoa thường (G3-06, AC-11)", () => {
  const p = build(3, B1, [LINE]) as Extract<Plan, { g: 3 }>;
  let s: State = init(p);
  assert.throws(() => act(p, s, { type: "honey", from: [0, 6] }));
  for (let c = 2; c <= 6; c++) {
    s = act(p, s, { type: "open", cell: [0, c], from: [0, c - 1] }).s;
    const q = p.qs[s.idx], g = q.k === "q07" ? `  ${q.ans.toUpperCase()} ` : q.k === "q19" ? q.ans.map((x) => ` ${x.toUpperCase()}`) : q.ans;
    const o = act(p, s, { type: "reply", given: g }); assert.equal(o.res.ok, true); s = o.s;
  }
  s = act(p, s, { type: "honey", from: [0, 6] }).s;
  assert.equal(s.end, "completed"); assert.equal(s.score, 100);
  assert.equal(norm(" By "), "by"); assert.equal(norm("don’t"), norm("don't"));
});
test("G3: hộp câu hỏi đã mở không né được; hết giờ thì câu đang mở không tính (G3-08, BR-05)", () => {
  const p = build(3, B1, [LINE]) as Extract<Plan, { g: 3 }>;
  let s: State = init(p);
  s = act(p, s, { type: "open", cell: [0, 2], from: [0, 1] }).s;
  assert.throws(() => act(p, s, { type: "honey", from: [0, 6] }));
  assert.equal(act(p, s, { type: "open", cell: [0, 2], from: [0, 1] }).s.idx, 0);
  const t = stop(p, s, "time_up");
  assert.equal(t.end, "time_up"); assert.equal(t.open, null); assert.equal(t.score, 0); assert.equal(t.log.length, 0);
});
test("20 bản đồ: đủ 10 ô hỏi, mọi đường tới lọ mật qua ít nhất 4 ô hỏi (MAP-01, MAP-02)", () => {
  for (const m of maps) {
    const S = find(m.rows, "S"), H = find(m.rows, "H");
    assert.equal(m.rows.join("").split("?").length - 1, 10, m.id);
    assert.ok(path(m.rows, { cells: {} }, S, H, true), m.id);
    assert.ok(!path(m.rows, { cells: {} }, S, H, false), `${m.id}: tới được lọ mật mà không qua ô hỏi`);
  }
});
test("Mỗi chặng đủ dữ liệu cho cả 3 game và tiêu đề kết quả theo mức điểm", () => {
  assert.equal(sets.length, 41);
  for (const s of sets) { for (const g of [1, 2, 3] as const) build(g, s, [maps[0].rows]); assert.equal(new Set(s.words.map((w) => w.vi)).size, 12, s.id); }
  assert.deepEqual([100, 90, 80, 70, 50, 40, 0].map(resultTitle), ["Congratulations!", "Great job!", "Great job!", "Good try!", "Good try!", "Try again!", "Try again!"]);
  assert.equal(xpOf(10, true), 20); assert.equal(xpOf(10, false), 4);
});
