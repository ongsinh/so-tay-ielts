import Link from "next/link";
import { Lobby } from "@/components/game/Lobby";
import { Shell } from "@/components/Shell";
import { getUser } from "@/lib/auth";
import { SAMPLE_SET } from "@/lib/game/meta";
import { lobby } from "@/lib/game/server";
export const metadata = { title: "Game Destination" };
export default async function Page({ searchParams }: { searchParams: Promise<{ chang?: string }> }) {
  const [u, sp] = await Promise.all([getUser(), searchParams]);
  const d = await lobby(u?.id ?? null), start = d.sets.some((s) => s.id === sp.chang) ? sp.chang! : null;
  return <Shell user={u} active="/game" theme="sky"><div className="stack">
    <header><div><span className="t-note">Ôn từ vựng và ngữ pháp theo sách Destination</span><h1 className="t-display">Game Destination</h1></div></header>
    {!u && <p className="card gm-note">Khách được chơi thử chặng {SAMPLE_SET} (mỗi game một lượt, không lưu điểm). <Link href="/auth/login?redirect=%2Fgame">Đăng nhập</Link> để chơi mọi chặng, giữ kỷ lục và vào bảng xếp hạng tuần.</p>}
    <Lobby sets={d.sets} best={d.best} active={d.active} guest={!u} start={u ? start : start ?? SAMPLE_SET} />
    <p className="t-small gm-credit">Hình: Fluent Emoji, Copyright (c) Microsoft Corporation, MIT License (<a href="/game/licenses/Fluent-Emoji-MIT.txt">giấy phép</a>). Âm thanh: SFX Kit by Wyzowl và plinkfx (CC0). Giọng đọc tạo bằng Kokoro-82M (Apache 2.0). Câu hỏi soạn mới theo chủ đề của sách, không chép bài tập trong sách.</p>
  </div></Shell>;
}
