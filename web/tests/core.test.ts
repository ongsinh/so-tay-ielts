import assert from "node:assert/strict";
import { test } from "node:test";
import { arpaToIpa, properNouns, sentenceIpa } from "../src/lib/ipa";
import { buildSegments, clozeQuiz, mergeChunks, parseTranscript, planChunks, stampMs } from "../src/lib/segment";
import { checkWords, scoreSpeech, tokens } from "../src/lib/text";
import { parseYoutubeId } from "../src/lib/youtube";

test("Dictation: bỏ qua hoa/thường và dấu câu (BR-06)", () => {
  assert.deepEqual(checkWords("Where are you from, Yumi?", ["where", "are", "YOU", "from", "yumi"]), [true, true, true, true, true]);
  assert.deepEqual(checkWords("I don't know.", ["I", "dont", "now"]), [true, true, false]);
  assert.deepEqual(checkWords("It’s a 30-day plan", ["it's", "a", "30", "day", "plan"]), Array(5).fill(true));
  assert.deepEqual(checkWords("for 30 days", ["for"]), [true, false, false]);
  assert.deepEqual(checkWords("eight things", ["8", "things"]), [true, true]);
});
test("Tách từ giữ nguyên số và viết tắt", () => {
  assert.deepEqual(tokens("write 1,667 words -- J.K. Rowling's").map((t) => t.norm), ["write", "1667", "words", "jk", "rowlings"]);
});
test("Shadowing: chấm theo từ đúng thứ tự", () => {
  assert.equal(scoreSpeech("This is how sleep works", "this is how sleep works").score, 100);
  const r = scoreSpeech("Go to bed at the same time", "go to bad at same time");
  assert.deepEqual(r.hits, [true, true, false, true, false, true, true]);
  assert.equal(scoreSpeech("hello", "").score, 0);
});
test("IPA và danh từ riêng", () => {
  assert.equal(arpaToIpa("R AH1 N"), "rʌn");
  assert.equal(sentenceIpa("about"), "əˈbaʊt");
  assert.deepEqual(properNouns("Have you been to Mt. Kilimanjaro with Morgan? I have."), ["Mt", "Kilimanjaro", "Morgan"]);
  assert.deepEqual(properNouns("The sun is hot. It shines."), []);
});
test("Đọc link YouTube", () => {
  for (const u of ["https://www.youtube.com/watch?v=JnfBXjWm7hc&t=3", "youtu.be/JnfBXjWm7hc?si=x", "https://m.youtube.com/shorts/JnfBXjWm7hc"]) assert.equal(parseYoutubeId(u), "JnfBXjWm7hc");
  for (const u of ["https://vimeo.com/123", "https://evil.com/watch?v=JnfBXjWm7hc", "abc", "https://youtube.com/watch?v=short"]) assert.equal(parseYoutubeId(u), null);
});
test("Đọc phụ đề SRT, VTT và bản chép lời YouTube", () => {
  const srt = parseTranscript("1\n00:00:01,500 --> 00:00:03,000\nHello <i>there</i>\n\n2\n00:00:03,000 --> 00:00:05,250\nHow are you?\n");
  assert.deepEqual(srt, [{ start: 1500, end: 3000, text: "Hello there" }, { start: 3000, end: 5250, text: "How are you?" }]);
  const yt = parseTranscript("0:01\nHello everyone\n0:04\nToday we learn\n1:02:03\nBye now");
  assert.deepEqual(yt.map((c) => [c.start, c.text]), [[1000, "Hello everyone"], [4000, "Today we learn"], [3723000, "Bye now"]]);
  assert.equal(parseTranscript("0:05 12 seconds[Music]hello world\n0:09 ok then")[0].text, "hello world");
});
test("Chia câu: phủ hết lời, đúng thứ tự, ghép bản dịch", () => {
  const en = [{ start: 0, end: 1000, text: "So in college," }, { start: 1000, end: 2000, text: "I was a government major." }, { start: 2000, end: 5000, text: "It was fun and easy. We all loved it there." }];
  const vi = [{ start: 0, end: 2000, text: "Hồi đại học tôi học ngành chính phủ." }, { start: 2000, end: 5000, text: "Vui và dễ. Chúng tôi đều thích." }];
  const s = buildSegments(en, vi);
  assert.equal(s.map((x) => x.en).join(" "), en.map((x) => x.text).join(" "));
  assert.equal(s.length, 3);
  assert.equal(s[2].vi, "Chúng tôi đều thích.");
  assert.ok(s.every((x, i) => x.end > x.start && (!i || x.start >= s[i - 1].end)));
});
test("Quiz dự phòng: 5 câu, 3 phương án khác nhau", () => {
  const w = "planet ocean forest mountain river animal weather science history language student teacher".split(" ");
  const z = clozeQuiz(w.map((x, i) => ({ start: i, end: i + 1, en: `We will study the ${x} today`, vi: "" })));
  assert.equal(z.length, 5);
  for (const x of z) assert.equal(new Set(x.options).size, 3);
});
test("Tự bóc tách: chia đoạn phủ hết video, có phần gối", () => {
  assert.deepEqual(planChunks(90), [{ from: 0, to: 90, until: 90 }]);
  assert.deepEqual(planChunks(230), [{ from: 0, to: 230, until: 230 }]);
  const p = planChunks(1800);
  assert.equal(p.length, 10);
  assert.deepEqual([p[0].to, p[1].from, p[9].to], [200, 180, 1800]);
  for (let i = 1; i < p.length; i++) assert.equal(p[i].from, p[i - 1].until);
});
test("Tự bóc tách: ghép đoạn, không trùng câu, mốc giờ tính từ đầu đoạn hay đầu video đều đúng", () => {
  assert.equal(stampMs("01:15.4"), 75400); assert.equal(stampMs("5:07"), 307000); assert.equal(stampMs("xx"), null);
  const plan = planChunks(360), s = (a: number, b: number, en: string) => ({ start: a * 1000, end: b * 1000, en, vi: "v" });
  const first = [s(1, 4, "One here."), s(177, 183, "Crosses the edge here."), s(184, 188, "Next one.")];
  for (const off of [0, 180]) {
    const second = [s(off + 0.2, off + 3, "the edge here."), s(off + 4, off + 8, "Next one."), s(off + 100, off + 104, "Last."), { start: null, end: 5, en: "bad", vi: "" }, s(off + 700, off + 704, "Beyond.")];
    const r = mergeChunks(plan, [first, second], 360);
    assert.deepEqual(r.map((x) => [x.start / 1000, x.en]), [[0.7, "One here."], [176.7, "Crosses the edge here."], [183.7, "Next one."], [279.7, "Last."]]);
    assert.ok(r.every((x, i) => !i || x.start >= r[i - 1].end));
  }
  assert.deepEqual(mergeChunks(planChunks(60), [[]], 60), []);
});
