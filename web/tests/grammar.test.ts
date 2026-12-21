import assert from "node:assert/strict";
import { test } from "node:test";
import { grade, solution, transformWarning } from "../src/lib/grammar/grade";
import { parseCsv, planImport } from "../src/lib/grammar/import";
import { buildExercise, parseQuestion } from "../src/lib/grammar/parse";
import { level, masteryOf } from "../src/lib/grammar/progress";
import { loadContent } from "../scripts/grammar-content";

const one = (t: string, s: string) => parseQuestion(t, s);
test("Q01, Q02: chọn đáp án theo vị trí", () => {
  const x = one("Q01", "G01.1 | She [*walks/is walking] home. | vì");
  assert.deepEqual(x.data.options, ["walks", "is walking"]);
  assert.equal(grade("Q01", x.data, x.answers, 0).points, 1); assert.equal(grade("Q01", x.data, x.answers, 1).points, 0); assert.equal(grade("Q01", x.data, x.answers, null).points, 0);
});
test("Q04: chấp nhận dạng rút gọn, hoa thường và đáp án khác", () => {
  const x = one("Q04", "G01.2 | They ___ (not listen) now. | are not listening | vì");
  for (const r of ["are not listening", "aren't listening", "Aren’t  listening"]) assert.equal(grade("Q04", x.data, x.answers, r).points, 1, r);
  assert.equal(grade("Q04", x.data, x.answers, "don't listen").points, 0);
});
test("Q08: cảnh báo thiếu từ khoá và sai số từ trước khi chấm", () => {
  const x = one("Q08", "G03.1 | I started work here in 2019. | SINCE | I ___ 2019. | have worked here since | vì");
  assert.ok(transformWarning(x.data, "have worked here from")); assert.equal(transformWarning(x.data, "have worked here since"), null);
  assert.equal(grade("Q08", x.data, x.answers, "'ve worked here since").points, 1);
});
test("Q10: từ thừa và câu đã đúng", () => {
  const a = one("Q10", "G01.1 | He is goes home. | is | vì"), b = one("Q10", "G01.1 | He goes home. | - | vì");
  assert.equal(grade("Q10", a.data, a.answers, 1).points, 1); assert.equal(grade("Q10", a.data, a.answers, -1).points, 0); assert.equal(grade("Q10", b.data, b.answers, -1).points, 1);
  assert.throws(() => one("Q10", "G01.1 | He is as tall as is me. | as | vì"), /nhiều lần/);
});
test("Dòng sai báo lỗi rõ", () => {
  assert.throws(() => one("Q02", "G01.1 | câu ___ | a / b | vì"), /đáp án đúng/); assert.throws(() => one("Q04", "G01.1 | câu ___ | x"), /cần 4 phần/);
  assert.throws(() => buildExercise({ type: "Q07", data: { passage: "a (1) b (2)" }, src: ["G01.1 | x | vì"] }), /2 chỗ trống/);
});
test("Mức nắm vững nghiêng về các câu gần nhất", () => {
  assert.ok(masteryOf([1, 1, 0, 0]) > masteryOf([0, 0, 1, 1])); assert.equal(level(0, 0), "new"); assert.equal(level(100, 2), "learning"); assert.equal(level(70, 5), "fair"); assert.equal(level(80, 5), "master");
});
test("CSV: ô có dấu phẩy, ngoặc kép, dấu chấm phẩy", () => {
  assert.deepEqual(parseCsv('a,b\n"x, ""y""",2\r\n\n'), [["a", "b"], ['x, "y"', "2"]]); assert.deepEqual(parseCsv("a;b\n1;2"), [["a", "b"], ["1", "2"]]);
});
test("Nhập hàng loạt: gom bài luyện và báo lỗi đúng dòng", () => {
  const known = { lessons: new Set(["B1-U1"]), kps: new Set(["G01.1"]) }, h = "lesson,type,content,box\n";
  const ok = planImport(h + 'B1-U1,Q01,G01.1 | He [*goes/go]. | vì,\nB1-U1,q01,G01.1 | We [*go/goes]. | vì,\nB1-U1,Q05,G01.1 | I ___ it. | like | vì,"like, hate"', known);
  assert.deepEqual(ok.errors, []); assert.deepEqual(ok.groups.map((g) => [g.ex.type, g.rows.length]), [["Q01", 2], ["Q05", 1]]);
  const bad = planImport(h + "B9-U1,Q01,x,\nB1-U1,Q99,x,\nB1-U1,Q01,G99.1 | He [*goes/go]. | vì,\nB1-U1,Q05,G01.1 | I ___. | go | vì,", known);
  assert.deepEqual(bad.errors.map((e) => e.row), [2, 3, 4, 5]);
  assert.equal(planImport('[{"lesson":"B1-U1","type":"Q01","content":"G01.1 | He [*goes/go]. | vì"}]', known).groups.length, 1); assert.equal(planImport("[{", known).errors.length, 1);
});
test("Toàn bộ nội dung: mọi đáp án đều được chấm đúng, mỗi điểm kiến thức có từ 5 câu", () => {
  const c = loadContent(), n = new Map<string, number>(), codes = new Set([...c.topics.flatMap((t) => t.kps.map((k) => k.code)), ...c.vocab.map((v) => v.code)]);
  assert.equal(c.lessons.length, 70);
  for (const x of c.lessons.flatMap((l) => l.exercises.flatMap((e) => e.questions))) {
    for (const k of x.kps) { assert.ok(codes.has(k), k); n.set(k, (n.get(k) ?? 0) + 1); }
    assert.ok(solution(x.type, x.data, x.answers).every(Boolean), x.src); assert.ok(x.explanation.length > 3, x.src);
  }
  for (const k of codes) assert.ok((n.get(k) ?? 0) >= 5, k);
});
