import { readFileSync } from "node:fs";
import { parseItems, parseTheory, parseVocab, vocabExercises, type Ex } from "../src/lib/grammar/parse";
const dir = (p: string) => readFileSync(new URL(`../db/content/grammar/${p}`, import.meta.url), "utf8");
export type Lesson = { id: string; track: "B1" | "B2"; unit: number; kind: "G" | "V"; vi: string; en: string; goal: string; vocab: string | null; official: string[]; kps: string[]; exercises: Ex[] };
export function loadContent() {
  const topics = [1, 2, 3].flatMap((i) => parseTheory(dir(`theory-${i}.txt`)));
  const items = ["items-b1a", "items-b1b", "items-b2"].flatMap((f) => parseItems(dir(`${f}.txt`)));
  const vocab = ["vocab-b1a", "vocab-b1b", "vocab-b2a", "vocab-b2b"].flatMap((f) => parseVocab(dir(`${f}.txt`)));
  const all = topics.flatMap((t) => t.kps.map((k) => k.code));
  const lessons: Lesson[] = dir("units.txt").replace(/\r/g, "").split("\n").filter((l) => l.trim() && l[0] !== "#").map((l) => {
    const [id, ref, vi, en] = l.split("|").map((x) => x.trim()), track = id.slice(0, 2) as "B1" | "B2", unit = Number(id.split("U")[1]);
    if (ref[0] === "V") { const t = vocab.find((x) => x.code === ref)!; return { id, track, unit, kind: "V", vi, en, goal: "", vocab: ref, official: [], kps: [], exercises: vocabExercises(ref, t.entries) }; }
    const u = items.find((x) => x.id === id); if (!u) throw new Error(`Thiếu câu hỏi cho ${id}`);
    const official = ref.split(",").flatMap((r) => (r.includes(".") ? [r] : all.filter((k) => k.startsWith(`${r}.`)))), used = new Set(u.exercises.flatMap((e) => e.questions.flatMap((x) => x.kps)));
    return { id, track, unit, kind: "G", vi, en, goal: u.goal, vocab: null, official, kps: all.filter((k) => used.has(k) || official.includes(k)), exercises: u.exercises };
  });
  return { topics, vocab, lessons };
}
