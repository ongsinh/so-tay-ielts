export type Level = "new" | "learning" | "fair" | "master";
export const LEVEL_NAME: Record<Level, string> = { new: "Chưa học", learning: "Đang học", fair: "Khá", master: "Thành thạo" };
/** % đúng có trọng số thời gian: câu mới nhất nặng nhất, mỗi câu lùi lại còn 90%. `points` xếp từ mới đến cũ. */
export function masteryOf(points: number[]): number {
  let s = 0, w = 0;
  points.slice(0, 20).forEach((p, i) => { const k = 0.9 ** i; s += p * k; w += k; });
  return w ? Math.round((s / w) * 100) : 0;
}
/** Dưới 3 câu thì chưa đủ căn cứ để xếp Khá hay Thành thạo. */
export const level = (score: number, n: number): Level => (n === 0 ? "new" : n < 3 || score < 60 ? "learning" : score < 80 ? "fair" : "master");
