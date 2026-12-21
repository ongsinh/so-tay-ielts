import { notFound } from "next/navigation";
import { Runner } from "@/components/grammar/Runner";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { roadmap, testName, type AttemptKind } from "@/lib/grammar/server";
export const metadata = { title: "Làm bài" };
const KINDS: AttemptKind[] = ["exercise", "kp", "topic", "skip", "mistakes", "placement", "test"];

export default async function Page({ params, searchParams }: { params: Promise<{ kind: string; ref: string }>; searchParams: Promise<{ lai?: string }> }) {
  const p = await params, kind = p.kind as AttemptKind, ref = decodeURIComponent(p.ref);
  if (!KINDS.includes(kind)) notFound();
  const user = await requireUser(`/ngu-phap/lam/${kind}/${p.ref}`);
  let intro: React.ComponentProps<typeof Runner>["intro"];
  if (kind === "test") {
    const t = (await roadmap(user)).tests.find((x) => x.id === ref); if (!t) notFound();
    intro = { title: `${testName(t)} (U${t.units[0]}–U${t.units.at(-1)})`, minutes: t.minutes, back: `/ngu-phap?tab=${t.track.toLowerCase()}`, lines: [`Tổng ${t.total} điểm. Câu viết lại với từ cho sẵn 2 điểm, các câu khác 1 điểm.`, `Thời gian gợi ý ${t.minutes} phút.`, "Đáp án và giải thích hiện sau khi nộp bài.", "Bài làm được lưu tự động, bạn có thể làm tiếp trên thiết bị khác."] };
  } else if (kind === "placement") intro = { title: "Kiểm tra xếp lớp", minutes: 15, back: "/ngu-phap", lines: ["30 câu, khoảng 15 phút: 15 chủ điểm, mỗi chủ điểm một câu B1 và một câu B2.", "Chủ điểm nào đúng cả hai câu được đánh dấu đã nắm.", "Kết quả gợi ý lộ trình B1 hoặc B2, bạn vẫn đổi lại được."] };
  else if (kind === "skip") intro = { title: `Học vượt ${ref}`, back: `/ngu-phap/bai/${ref}`, lines: ["10 câu chọn từ các bài luyện của bài học này.", "Đạt từ 80% thì bài học được tính là hoàn thành và bài kế tiếp sẽ mở.", "Chưa đạt thì bạn có thể làm lại, mỗi lượt là các câu khác."] };
  return <Shell user={user} active="/ngu-phap" theme={kind === "test" ? "peach" : "mint"}><Runner kind={kind} target={ref} restart={(await searchParams).lai === "1"} intro={intro} /></Shell>;
}
