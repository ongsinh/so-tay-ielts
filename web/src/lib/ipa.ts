import { dictionary as cmu } from "cmu-pronouncing-dictionary";
import { tokens } from "./text";

const MAP: Record<string, string> = {
  AA: "ɑː", AE: "æ", AH: "ʌ", AO: "ɔː", AW: "aʊ", AY: "aɪ", B: "b", CH: "tʃ", D: "d", DH: "ð", EH: "e", ER: "ɝː", EY: "eɪ", F: "f", G: "ɡ",
  HH: "h", IH: "ɪ", IY: "iː", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ", OW: "oʊ", OY: "ɔɪ", P: "p", R: "r", S: "s", SH: "ʃ", T: "t",
  TH: "θ", UH: "ʊ", UW: "uː", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ",
};
const VOWEL = /\d$/;
const ONSET2 = new Set("P R,P L,B R,B L,T R,D R,K R,K L,G R,G L,F R,F L,TH R,SH R,S P,S T,S K,S M,S N,S L,S W,T W,D W,K W,P Y,B Y,K Y,F Y,M Y,HH Y,V Y".split(","));
const dict = cmu as Record<string, string>;

export function arpaToIpa(arpa: string): string {
  const p = arpa.split(" ");
  const multi = p.filter((x) => VOWEL.test(x)).length > 1;
  const out = p.map((x) => {
    const b = x.replace(/\d/, "");
    if (b === "AH" && x.endsWith("0")) return "ə";
    if (b === "ER" && x.endsWith("0")) return "ɚ";
    if (b === "IY" && x.endsWith("0")) return "i";
    return MAP[b] ?? "";
  });
  if (!multi) return out.join("");
  // đặt dấu trọng âm trước cụm phụ âm đầu của âm tiết
  p.forEach((x, i) => {
    const s = x.match(/([12])$/)?.[1];
    if (!s) return;
    let k = i;
    if (k > 0 && !VOWEL.test(p[k - 1]) && p[k - 1] !== "NG") k--;
    if (k < i && k > 0 && !VOWEL.test(p[k - 1]) && ONSET2.has(`${p[k - 1]} ${p[k]}`)) k--;
    out[k] = (s === "1" ? "ˈ" : "ˌ") + out[k];
  });
  return out.join("");
}
export function wordIpa(word: string): string {
  const w = word.toLowerCase().replace(/’/g, "'");
  const a = dict[w] ?? dict[w.replace(/[.,]/g, "")];
  return a ? arpaToIpa(a) : "";
}
export function sentenceIpa(text: string): string {
  return tokens(text).map((t) => wordIpa(t.text) || t.text.toLowerCase()).join(" ");
}
/** Danh từ riêng: từ viết hoa mà không phải do đứng đầu câu. */
export function properNouns(text: string): string[] {
  const out = new Set<string>();
  const ts = tokens(text);
  ts.forEach((t, i) => {
    if (!/^\p{Lu}/u.test(t.text) || /^I(['’]\w+)?$/.test(t.text)) return;
    const before = text.slice(0, t.start).replace(/["“‘'(\s]+$/, "");
    const sentenceStart = i === 0 || (/[.!?:—–-]$/.test(before) && !/\b(?:Mt|Mr|Mrs|Ms|Dr|St|Prof|[A-Z])\.$/.test(before));
    if (!sentenceStart || (/^\p{Lu}{2,}$/u.test(t.text) && t.text.length < 6)) out.add(t.text.replace(/['’]s$/, ""));
  });
  return [...out];
}
