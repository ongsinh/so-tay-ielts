import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { act, build, init, mistakes, orderQ, type Plan, review, type SetData, solved, type State, stop, view, wrongWords } from "../src/lib/game/engine";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../db/content/game/${f}`, import.meta.url), "utf8"));
const base: SetData[] = read("destination.json"), part2: { id: string; g5: SetData["g5"]; g8: SetData["g8"] }[] = read("game-5-6-8.json");
const sets = base.map((s) => ({ ...s, ...part2.find((x) => x.id === s.id)! }) as SetData);
const set = (id: string) => sets.find((s) => s.id === id)!;
type P5 = Extract<Plan, { g: 5 }>; type P6 = Extract<Plan, { g: 6 }>; type P8 = Extract<Plan, { g: 8 }>;
const run = <T extends Plan>(p: T, s: State, x: Parameters<typeof act>[2]) => act(p, s, x);

test("Dữ liệu phần 2: 41 chặng, mỗi chặng đủ 10 câu ghép và 10 từ thừa chữ cái", () => {
  assert.equal(part2.length, 41);
  for (const s of sets) { assert.ok(s.g5!.length >= 10, s.id); assert.ok(s.g8!.length >= 10, s.id); }
  assert.equal(sets.reduce((n, s) => n + s.g5!.length, 0), 410);
  assert.equal(sets.reduce((n, s) => n + s.g8!.length, 0), 474);
});

test("G5: câu đúng 10 điểm, đáp án không có trong view, mỗi câu chấm một lần (G5-05, NFR-09, BR-09)", () => {
  const p = build(5, set("B1-03"), []) as P5;
  assert.equal(p.qs.length, 10);
  let s = init(p);
  const v = JSON.stringify(view(p, s));
  assert.ok(!v.includes("orders") && !v.includes(p.qs[0].sentence) && !v.includes(".mp3"));
  const r = run(p, s, { type: "order", i: 0, order: p.qs[0].orders[0] }); s = r.s;
  assert.equal(r.res.ok, true); assert.equal(s.score, 10); assert.equal(r.res.answer, p.qs[0].sentence);
  assert.throws(() => run(p, s, { type: "order", i: 0, order: p.qs[0].orders[0] }));
});

test("AC-19: G5 chưa xếp đủ mảnh thì không Submit được", () => {
  const p = build(5, set("B1-01"), []) as P5, s = init(p), n = p.qs[0].pieces.length;
  assert.throws(() => run(p, s, { type: "order", i: 0, order: p.qs[0].orders[0].slice(0, n - 1) }), /xếp đủ/);
  assert.throws(() => run(p, s, { type: "order", i: 0, order: [0, 0, 1, 2, 3].slice(0, n) }), /xếp đủ/);
});

test("AC-21: C-07-T03 xếp \"I've countless times told you not to do that!\" vẫn tính đúng (G5-08)", () => {
  const it = set("C-07").g5!.find((x) => x.id === "C-07-T03")!;
  for (let k = 0; k < 30; k++) {
    const q = orderQ(it), idx = (t: string) => q.pieces.indexOf(t);
    const p: P5 = { g: 5, qs: [q] }, order = ["I've", "countless times", "told you", "not", "to do that!"].map(idx);
    assert.equal(run(p, init(p), { type: "order", i: 0, order }).res.ok, true);
    assert.equal(run(p, init(p), { type: "order", i: 0, order: ["told you", "I've", "countless times", "not", "to do that!"].map(idx) }).res.ok, false);
  }
});

test("AC-22: G5 đúng 7, sai 3 thì kết thúc sau câu 10 với 70 điểm; câu sai vào Sổ lỗi sai (BR-16)", () => {
  const p = build(5, set("B2-05"), []) as P5;
  let s = init(p);
  p.qs.forEach((q, i) => { const o = q.orders[0], bad = [...o.slice(1), o[0]]; s = run(p, s, { type: "order", i, order: i < 7 ? o : bad }).s; });
  assert.equal(s.end, "completed"); assert.equal(s.score, 70); assert.equal(s.correct, 7);
  const m = mistakes(p, s);
  assert.equal(m.length, 3); assert.ok(m.every((x) => x.kind === "order" && x.id.startsWith("o:")));
  assert.equal(solved(p, s).length, 7); assert.equal(review(p, s).length, 3); assert.equal(wrongWords(p, s).length, 0);
});

test("AC-23: G5 vào câu mới 100 lần, không lần nào mảnh nằm sẵn theo thứ tự đúng (G5-09)", () => {
  for (const s of sets) for (const it of s.g5!) for (let k = 0; k < 100; k++) {
    const q = orderQ(it), id = [...q.pieces.keys()];
    assert.ok(!q.orders.some((o) => o.every((x, j) => x === id[j])), it.id);
  }
});

const g6 = (id = "B1-03") => build(6, set(id), []) as P6;
const right6 = (p: P6, s: State) => p.beltWord.indexOf(p.hold[s.idx]);
const wrong6 = (p: P6, s: State, skip = -1) => p.belt.findIndex((_, t) => t !== right6(p, s) && t !== skip && !s.cleared.includes(t));

test("G6: 10 biển, thứ tự băng chuyền khác thứ tự khỉ giơ, không trùng nghĩa, tốc độ theo sách (G6-01, G6-11, G6-12, ND-19)", () => {
  for (let k = 0; k < 50; k++) {
    const p = g6();
    assert.equal(p.belt.length, 10); assert.notDeepEqual(p.hold, p.beltWord);
    assert.equal(new Set(p.words.map((w) => w.vi)).size, 10);
    const v = view(p, init(p));
    assert.equal(v.belt.length, 10); assert.ok(v.hold); assert.ok(!JSON.stringify(v).includes("beltWord") && !JSON.stringify(v).includes(".mp3"));
  }
  assert.equal(g6("B1-01").speed, 14); assert.equal(g6("B2-01").speed, 12); assert.equal(g6("C-01").speed, 10);
  assert.equal(g6("B2-01").slow, true); assert.equal(g6("C-01").slow, false);
});

test("AC-24: G6 sai, sai, đúng, sai, sai thì chưa thua, sai liên tiếp 2/3, 10 điểm", () => {
  const p = g6(); let s = init(p);
  s = run(p, s, { type: "hang", t: wrong6(p, s) }).s;
  s = run(p, s, { type: "hang", t: wrong6(p, s, s.bad!) }).s;
  s = run(p, s, { type: "hang", t: right6(p, s) }).s;
  assert.equal(s.streak, 0);
  s = run(p, s, { type: "hang", t: wrong6(p, s) }).s;
  s = run(p, s, { type: "hang", t: wrong6(p, s, s.bad!) }).s;
  assert.equal(s.end, null); assert.equal(s.streak, 2); assert.equal(s.score, 10); assert.equal(view(p, s).streak, 2);
});

test("AC-25: G6 đúng 4 biển rồi sai 3 lần liên tiếp thì kết thúc, 40 điểm, liệt kê 6 cặp chưa treo", () => {
  const p = g6(); let s = init(p);
  for (let k = 0; k < 4; k++) s = run(p, s, { type: "hang", t: right6(p, s) }).s;
  for (let k = 0; k < 3; k++) s = run(p, s, { type: "hang", t: wrong6(p, s, s.bad!) }).s;
  assert.equal(s.end, "three_wrong"); assert.equal(s.score, 40);
  const r = review(p, s);
  assert.equal(r.filter((x) => x.explain === "Chưa treo").length, 6);
  assert.equal(wrongWords(p, s).length, 1); // một biển khỉ cầm bị treo sai
});

test("AC-27: G6 bấm hai lần liền vào cùng một biển sai chỉ tính một lần sai", () => {
  const p = g6(); let s = init(p);
  const t = wrong6(p, s);
  s = run(p, s, { type: "hang", t }).s;
  const again = run(p, s, { type: "hang", t });
  assert.equal(again.res.dup, true); assert.equal(again.s.streak, 1); assert.equal(again.s.log.length, 1);
});

test("AC-28: G6 treo đủ 10 biển, có 5 lần sai rải rác thì vẫn 100 điểm", () => {
  const p = g6(); let s = init(p), miss = 0;
  while (!s.end) {
    if (miss < 5 && s.idx % 2 === 0 && s.streak === 0) { s = run(p, s, { type: "hang", t: wrong6(p, s) }).s; miss++; }
    else s = run(p, s, { type: "hang", t: right6(p, s) }).s;
  }
  assert.equal(miss, 5); assert.equal(s.end, "completed"); assert.equal(s.score, 100);
  assert.throws(() => run(p, s, { type: "hang", t: 0 }));
});

test("AC-26: G6 không bấm gì thì không bị tính sai (chỉ hết giờ mới dừng)", () => {
  const p = g6(), s = stop(p, init(p), "time_up");
  assert.equal(s.score, 0); assert.equal(s.streak, 0); assert.equal(s.log.length, 0);
});

const g8 = (id: string) => build(8, set(id), []) as P8;
test("G8: 10 từ, đáp án không có trong view; chấm theo từ còn lại (G8-01, G8-07, NFR-09)", () => {
  const p = g8("B1-12"), s = init(p), v = view(p, s);
  assert.equal(p.qs.length, 10); assert.equal(v.word, p.qs[0].shown);
  assert.ok(!JSON.stringify(v).includes(`"${p.qs[0].answer}"`) && !JSON.stringify(v).includes(".mp3"));
  const lettter: P8 = { g: 8, hintBtn: false, qs: [{ id: "x", shown: "lettter", answer: "letter", extra: "t", at: 4, vi: "lá thư", img: null, audio: "" }] };
  for (const at of [2, 3, 4]) assert.equal(run(lettter, init(lettter), { type: "drop", i: 0, at }).res.ok, true);
  assert.equal(run(lettter, init(lettter), { type: "drop", i: 0, at: 0 }).res.ok, false);
});

test("AC-30: G8 \"climaote\" bỏ \"o\" thì đúng, còn \"climate\", +10 điểm; bỏ \"a\" thì sai và từ vào kho", () => {
  const it = set("B1-12").g8!.find((x) => x.shown === "climaote")!;
  const p: P8 = { g: 8, hintBtn: false, qs: [{ id: it.id, shown: it.shown, answer: it.answer, extra: it.extra, at: it.position - 1, vi: it.vi, img: null, audio: it.audio }] };
  const ok = run(p, init(p), { type: "drop", i: 0, at: 5 });
  assert.equal(ok.res.ok, true); assert.equal(ok.res.answer, "climate"); assert.equal(ok.s.score, 10);
  const bad = run(p, init(p), { type: "drop", i: 0, at: 4 });
  assert.equal(bad.res.ok, false); assert.equal(bad.res.extra, "o"); assert.equal(bad.res.at, 5);
  assert.deepEqual(wrongWords(p, bad.s).map((w) => w.word), ["climate"]); assert.equal(mistakes(p, bad.s).length, 0);
});

test("AC-31: G8 hết giờ khi đã chọn chữ nhưng chưa Submit thì câu đó không được tính", () => {
  const p = g8("B1-01"); let s = init(p);
  s = run(p, s, { type: "drop", i: 0, at: p.qs[0].at }).s;
  s = stop(p, s, "time_up");
  assert.equal(s.end, "time_up"); assert.equal(s.score, 10); assert.equal(s.log.length, 1);
  assert.throws(() => run(p, s, { type: "drop", i: 1, at: p.qs[1].at }));
});

test("AC-32: G8 ở B1 hiện sẵn nghĩa, ở B2 và C1 & C2 có nút Gợi ý", () => {
  assert.equal(view(g8("B1-05"), init(g8("B1-05"))).hintBtn, false);
  assert.equal(view(g8("B2-05"), init(g8("B2-05"))).hintBtn, true);
  assert.equal(view(g8("C-05"), init(g8("C-05"))).hintBtn, true);
});

test("AC-34: chọn C-07 thì mọi câu và từ của G5, G6, G8 đều thuộc chặng C-07", () => {
  const s = set("C-07");
  assert.ok((build(5, s, []) as P5).qs.every((q) => q.id.startsWith("C-07-")));
  assert.ok((build(6, s, []) as P6).words.every((w) => w.id.startsWith("C-07-")));
  assert.ok((build(8, s, []) as P8).qs.every((q) => q.id.startsWith("C-07-")));
});

test("TC-01 đến TC-05 của G8 trên cả 474 từ (phần kiểm được bằng máy, không cần từ điển)", () => {
  for (const s of sets) for (const it of s.g8!) {
    const at = it.position - 1;
    assert.equal(it.shown[at], it.extra, it.id);
    assert.equal([...it.shown].filter((_, k) => k !== at).join(""), it.answer, it.id);
    assert.ok(at > 0, `${it.id} TC-04`); assert.ok(it.shown[at - 1] !== it.extra && it.shown[at + 1] !== it.extra, `${it.id} TC-03`);
    assert.ok(!/\s/.test(it.shown), `${it.id} TC-05`); assert.notEqual(it.shown, it.answer);
  }
});
