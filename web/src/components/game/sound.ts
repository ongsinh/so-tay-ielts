"use client";
// Âm thanh của game: tải trước ở màn hướng dẫn, một nút loa tắt hết và nhớ cho lần sau (mục 4.3).
const cache = new Map<string, HTMLAudioElement>();
const KEY = "gm-mute";
export const isMuted = () => typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1";
export function setMuted(v: boolean) {
  localStorage.setItem(KEY, v ? "1" : "0");
  if (v) for (const a of playing) { a.pause(); } playing.clear();
}
const playing = new Set<HTMLAudioElement>();
const src = (name: string) => (name.startsWith("/") ? name : name.startsWith("voice:") ? `/game/voice/${name.slice(6)}.mp3` : `/game/sfx/${name}.mp3`);
export function preload(names: string[]) {
  for (const n of names) { const u = src(n); if (cache.has(u)) continue; const a = new Audio(u); a.preload = "auto"; cache.set(u, a); }
}
/** Phát một âm: tên hiệu ứng ("correct"), lời thoại ("voice:whale-intro") hoặc đường dẫn file từ. */
export function play(name: string | undefined, volume = 1) {
  if (!name || isMuted()) return;
  const u = src(name), base = cache.get(u) ?? new Audio(u);
  cache.set(u, base);
  const a = base.cloneNode(true) as HTMLAudioElement;
  a.volume = volume; playing.add(a); a.onended = () => playing.delete(a);
  a.play().catch(() => playing.delete(a));
}
export const COMMON = ["click", "popup", "correct", "wrong", "time-warning", "time-up", "score-count", "win", "finish", "lose", "applause"];
export const PER_GAME: Record<number, string[]> = {
  1: ["g1-kick", "g1-ball-fly", "g1-goal", "g1-saved", "voice:coach-intro"],
  2: ["g2-select", "g2-match", "g2-mismatch", "g2-clear", "voice:girl-intro", "voice:girl-win"],
  3: ["g3-step", "g3-blocked", "g3-question", "g3-type", "g3-stone", "g3-honey", "voice:whale-intro", "voice:whale-correct", "voice:whale-wrong", "voice:whale-win"],
  5: ["g5-pick", "g5-place", "g5-return", "g5-chalk", "g5-correct", "voice:g5-intro", "voice:g5-correct", "voice:g5-wrong", "voice:g5-win"],
  6: ["g6-belt", "g6-hang", "g6-match", "g6-mismatch", "g6-warning", "g6-new", "voice:g6-intro", "voice:g6-correct", "voice:g6-wrong", "voice:g6-last-chance", "voice:g6-lose", "voice:g6-win"],
  8: ["g8-select", "g8-return", "g8-remove", "g8-join", "g8-hatch", "voice:g8-intro", "voice:g8-correct", "voice:g8-wrong", "voice:g8-win"],
};
export const IMAGES: Record<number, string[]> = {
  1: ["backgrounds/stadium.svg", "objects/goal.svg", "objects/football.webp", "characters/keeper-ready.svg", "characters/keeper-dive-left.svg", "characters/keeper-dive-right.svg", "characters/keeper-save.svg", "characters/keeper-conceded.svg"],
  2: ["backgrounds/pink-garden.svg", "characters/girl.webp", "ui/wood-sign.svg", "ui/trophy.webp"],
  5: ["backgrounds/classroom.svg", "objects/blackboard.svg", "objects/sticky-note.svg", "objects/sticky-note-correct.svg", "objects/sticky-note-wrong.svg", "objects/slot-empty.svg", "characters/student-idle.svg", "characters/student-happy.svg", "characters/student-sad.svg"],
  6: ["backgrounds/jungle.svg", "objects/conveyor.svg", "objects/sign.svg", "objects/sign-correct.svg", "objects/sign-wrong.svg", "characters/monkey-sign.svg", "characters/monkey-happy.svg", "characters/monkey-sad.svg", "characters/monkey-idle.svg", "objects/banana.webp", "ui/wood-sign.svg"],
  8: ["backgrounds/meadow.svg", "objects/letter-tile.svg", "objects/letter-tile-selected.svg", "objects/letter-tile-correct.svg", "objects/letter-tile-wrong.svg", "objects/letter-gap.svg", "objects/hot-air-balloon.svg", "characters/duckling-idle.svg", "characters/duckling-happy.svg", "characters/duckling-sad.svg", "characters/chick-hatching.webp"],
  3: ["backgrounds/forest.svg", "characters/bear.webp", "characters/whale.webp", "objects/honey-pot.webp", "tiles/tile-grass.svg", "tiles/tile-stone.svg", "tiles/tile-question.svg", "tiles/tile-opened.svg", "tiles/tile-goal.svg", "ui/wood-sign.svg"],
};
export function preloadGame(g: number) {
  preload([...COMMON, ...PER_GAME[g]]);
  for (const i of [...IMAGES[g], "ui/star.webp", "ui/stopwatch.webp", "ui/trophy.webp", "ui/sad.webp", "ui/party.webp"]) { const im = new Image(); im.src = `/game/img/${i}`; }
}
