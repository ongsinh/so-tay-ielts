import "server-only";
import { q } from "./db";
import { wordIpa } from "./ipa";

export type Sense = { g: string; x?: string; t?: string; f?: string };
export type Entry = { word: string; pos: string; ipa: string; senses: Sense[] };
const IRREG: Record<string, string> = { went: "go", gone: "go", was: "be", were: "be", been: "be", are: "be", is: "be", am: "be", did: "do", done: "do", does: "do", had: "have", has: "have", said: "say", made: "make", took: "take", taken: "take", got: "get", gotten: "get", came: "come", saw: "see", seen: "see", knew: "know", known: "know", thought: "think", told: "tell", felt: "feel", left: "leave", kept: "keep", held: "hold", wrote: "write", written: "write", began: "begin", begun: "begin", built: "build", found: "find", gave: "give", given: "give", grew: "grow", grown: "grow", led: "lead", lost: "lose", meant: "mean", paid: "pay", ran: "run", spoke: "speak", spoken: "speak", spent: "spend", stood: "stand", taught: "teach", understood: "understand", won: "win", children: "child", people: "person", men: "man", women: "woman", feet: "foot", teeth: "tooth", mice: "mouse", lives: "life", leaves: "leaf", better: "good", best: "good", worse: "bad", worst: "bad" };
function lemmas(w: string): string[] {
  const o = [w, w.replace(/['’](s|re|ll|ve|d|m|t)$/, "")];
  if (IRREG[w]) o.push(IRREG[w]);
  const add = (suf: string, ...reps: string[]) => { if (w.endsWith(suf) && w.length - suf.length >= 2) for (const r of reps) o.push(w.slice(0, -suf.length) + r); };
  add("ies", "y"); add("es", "", "e"); add("s", ""); add("ied", "y"); add("ed", "", "e"); add("ing", "", "e"); add("ier", "y"); add("iest", "y"); add("er", "", "e"); add("est", "", "e"); add("ily", "y"); add("ly", "");
  const m = w.match(/^(.*?)([bdgklmnprt])\2(ed|ing|er|est)$/);
  if (m) o.push(m[1] + m[2]);
  return [...new Set(o)].filter(Boolean);
}
/** Tra một từ: ưu tiên đúng dạng, rồi tới dạng gốc (sloths → sloth, went → go). */
export async function lookup(raw: string): Promise<{ word: string; ipa: string; entries: Entry[]; base: string }> {
  const w = raw.toLowerCase().replace(/’/g, "'").trim().slice(0, 60);
  const list = lemmas(w);
  const rows = await q<Entry>("select word,pos,ipa,senses from dictionary where word=any($1) order by array_position($1::text[],word),pos_rank", [list]);
  const isForm = (e: Entry) => e.senses.every((s) => s.f);
  const extra = rows.filter((e) => e.word === w && isForm(e)).flatMap((e) => e.senses.map((s) => s.f!.toLowerCase())).filter((f) => !list.includes(f));
  if (extra.length) rows.push(...(await q<Entry>("select word,pos,ipa,senses from dictionary where word=any($1) order by pos_rank", [extra])));
  const real = rows.filter((e) => !isForm(e));
  const exact = real.filter((e) => e.word === w);
  // có dạng gốc rõ ràng thì ghép cả hai, tối đa 6 mục
  const entries = (real.length ? [...exact, ...real.filter((e) => e.word !== w && (!exact.length || extra.includes(e.word)))] : rows).slice(0, 6);
  return { word: w, ipa: wordIpa(w) || entries[0]?.ipa || "", entries, base: exact.length || !real.length ? w : entries[0].word };
}
export const suggest = (p: string) => q<{ word: string }>("select distinct word from dictionary where word like $1 order by word limit 8", [`${p.toLowerCase().replace(/[\\%_]/g, "\\$&")}%`]);
export type Base = { word: string; ipa: string; pos: string; meaning: string; cefr: string | null; found: boolean };
/** Đưa nhiều từ về dạng gốc cùng lúc (kids → kid, went → go), kèm nghĩa ngắn. Từ có nghĩa riêng ở đúng dạng đang viết thì giữ nguyên. */
export async function bases(words: string[]): Promise<Map<string, Base>> {
  const uniq = [...new Set(words)], cand = new Map(uniq.map((w) => [w, w.includes(" ") ? [w] : lemmas(w)])), all = [...new Set([...cand.values()].flat())];
  if (!all.length) return new Map();
  const get = (w: string[]) => q<Entry>("select word,pos,ipa,senses from dictionary where word=any($1) order by pos_rank", [w]), isForm = (e: Entry) => e.senses.every((s) => s.f);
  const rows = await get(all), forms = [...new Set(rows.filter(isForm).flatMap((e) => e.senses.map((s) => s.f!.toLowerCase())))].filter((f) => !all.includes(f));
  const [more, kept] = await Promise.all([forms.length ? get(forms) : [], q("select word,lower(word) k,pos,ipa_us,ipa_uk,meaning,cefr from v_words where lower(word)=any($1)", [[...all, ...forms]])]);
  const dict = new Map<string, Entry[]>(), sys = new Map(kept.map((x) => [x.k as string, x]));
  for (const e of [...rows, ...more]) dict.set(e.word, [...(dict.get(e.word) ?? []), e]);
  const real = (w: string) => (dict.get(w) ?? []).filter((e) => !isForm(e));
  return new Map(uniq.map((w) => {
    const of = (dict.get(w) ?? []).filter(isForm).flatMap((e) => e.senses.map((s) => s.f!.toLowerCase()));
    const hit = [w, ...of, ...cand.get(w)!.slice(1)].find((x) => sys.has(x) || real(x).length) ?? w, v = sys.get(hit), e = real(hit)[0];
    return [w, { word: v?.word ?? hit, ipa: v?.ipa_us || v?.ipa_uk || wordIpa(hit) || e?.ipa || "", pos: v?.pos || e?.pos || "", meaning: v?.meaning || (e?.senses.slice(0, 2).map((s) => s.g).join("; ") ?? "").slice(0, 300), cefr: v?.cefr ?? null, found: Boolean(v || e) }];
  }));
}
