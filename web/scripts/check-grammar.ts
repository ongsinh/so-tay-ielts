import { loadContent } from "./grammar-content";
const c = loadContent();
const n: Record<string, number> = {}, byType: Record<string, number> = {};
let g = 0, v = 0;
for (const l of c.lessons) for (const e of l.exercises) for (const x of e.questions) { byType[x.type] = (byType[x.type] ?? 0) + 1; l.kind === "G" ? g++ : v++; for (const k of x.kps) n[k] = (n[k] ?? 0) + 1; }
console.log("ngữ pháp", g, "từ vựng", v, "mục từ", c.vocab.reduce((a, t) => a + t.entries.length, 0)); console.log(byType);
const kps = c.topics.flatMap((t) => t.kps);
console.log("KP thiếu (<5):", kps.filter((k) => (n[k.code] ?? 0) < 5).map((k) => `${k.code}:${n[k.code] ?? 0}`).join(" "));
console.log("KP lạ:", Object.keys(n).filter((k) => k[0] === "G" && !kps.some((x) => x.code === k)));
for (const t of c.vocab) console.log(t.code, t.entries.length, c.lessons.find((l) => l.vocab === t.code)!.exercises.map((e) => `${e.type}:${e.questions.length}`).join(" "), "C không ví dụ:", (() => { const C = t.entries.filter((e) => e.kind === "C"), gs = new Set(C.map((e) => e.group)); return [...gs].filter((x) => !C.some((e) => e.group === x && e.examples.length)).length; })());
for (const l of c.lessons) if (l.kind === "G") { const miss = l.official.filter((k) => !l.kps.includes(k)); if (miss.length) console.log("thiếu so với Phụ lục A", l.id, miss.join(" ")); }
