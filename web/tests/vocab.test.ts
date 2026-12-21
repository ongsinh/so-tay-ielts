import assert from "node:assert/strict";
import { test } from "node:test";
import { accepts, gapOf, parseRows, pickForm, schedule, toCsv } from "../src/lib/vocab/core";

const c = (box: number, due = true, interval_days = 1) => ({ box, due, interval_days });
test("Lịch ôn: nhớ đúng thì giãn 1, 2, 4, 8, 16 ngày (BR-02)", () => {
  let box = 0; const days = [];
  for (let i = 0; i < 5; i++) { const n = schedule(c(box), true)!; box = n.box; days.push(n.days); }
  assert.deepEqual(days, [1, 2, 4, 8, 16]); assert.equal(box, 5);
  assert.deepEqual(schedule(c(5, true, 16), true), { box: 5, days: 32 }); assert.equal(schedule(c(5, true, 64), true)!.days, 64);
});
test("Lịch ôn: sai thì về mức 1, ôn sớm mà đúng thì giữ lịch (BR-20)", () => {
  assert.deepEqual(schedule(c(4, false, 8), false), { box: 1, days: 1 });
  assert.equal(schedule(c(3, false, 4), true), null);
  assert.deepEqual(schedule(c(0, false, 0), true), { box: 1, days: 1 });
});
test("Chấm từ gõ tay", () => {
  assert.ok(accepts("carbon footprint", " Carbon  Footprint ")); assert.ok(accepts("drop in (on)", "drop in")); assert.ok(accepts("drop in (on)", "drop in on"));
  assert.ok(accepts("work-life balance", "work life balance")); assert.ok(!accepts("afford", "aford")); assert.ok(!accepts("afford", "")); assert.ok(accepts("threaten", "threatens", "threatens"));
});
test("Điền câu: tìm được dạng đã chia, không bắt nhầm từ khác", () => {
  assert.equal(gapOf("commute", "She commutes to work.")!.hit, "commutes"); assert.equal(gapOf("ban", "Cities have banned bags.")!.hit, "banned"); assert.equal(gapOf("work out", "He works out daily.")!.hit, "works out");
  assert.equal(gapOf("diagnose", "She was diagnosed with flu.")!.hit, "diagnosed"); assert.equal(gapOf("vary", "Prices varied a lot.")!.hit, "varied");
  assert.equal(gapOf("bring up", "She had to bring up a child.")!.before, "She had to "); assert.equal(gapOf("fine", "He refined the plan."), null); assert.equal(gapOf("plan", "The planet is warm."), null);
});
test("Dạng bài trộn khó dần và lùi về khi thiếu dữ liệu", () => {
  assert.equal(pickForm("mix", { box: 0, meaning: "x", gap: true }), "flash"); assert.equal(pickForm("mix", { box: 3, meaning: "x", gap: false }), "type");
  assert.equal(pickForm("choice", { box: 1, meaning: "", gap: false }), "flash"); assert.equal(pickForm("type", { box: 1, meaning: "", gap: false }), "listen");
});
test("Nhập tệp: tab, phẩy, ngoặc kép, gạch nối, dòng tiêu đề, dòng lỗi (UC-05)", () => {
  assert.deepEqual(parseRows("word,meaning,example\nkids,trẻ em,\"Kids, please sit.\"\n").rows, [{ word: "kids", meaning: "trẻ em", example: "Kids, please sit." }]);
  assert.deepEqual(parseRows("afford\tđủ tiền\nboost\tthúc đẩy").rows.map((r) => r.meaning), ["đủ tiền", "thúc đẩy"]);
  assert.deepEqual(parseRows("1. carbon footprint - lượng khí thải\nwell-being").rows.map((r) => [r.word, r.meaning]), [["carbon footprint", "lượng khí thải"], ["well-being", ""]]);
  const p = parseRows("\uFEFFhello\nxin chào\n\n123"); assert.equal(p.rows.length, 1); assert.deepEqual(p.bad.map((b) => b.line), [2, 4]);
  const big = parseRows(Array.from({ length: 501 }, () => "word").join("\n").replace("word", "alpha")); assert.equal(big.rows.length, 500); assert.ok(big.cut);
});
test("Xuất CSV chặn công thức và nhân đôi ngoặc kép", () => { assert.equal(toCsv([["=1+1", 'a "b"']]), "\uFEFF\"'=1+1\",\"a \"\"b\"\"\"\r\n"); });

test("đọc danh sách: dòng có dấu phẩy lẫn với dòng chỉ có từ", () => {
  const r = parseRows("children\ncarbon footprint, lượng khí thải\nafford\nurban");
  assert.deepEqual(r.rows.map((x) => [x.word, x.meaning]), [["children", ""], ["carbon footprint", "lượng khí thải"], ["afford", ""], ["urban", ""]]);
});
