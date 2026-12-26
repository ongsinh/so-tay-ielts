import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MistakeList } from "@/components/game/Mistakes";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { mistakeList } from "@/lib/game/server";
export const metadata = { title: "Sổ lỗi sai của game" };
export default async function Page() {
  const u = await requireUser("/game/loi-sai"), items = await mistakeList(u.id);
  return <Shell user={u} active="/game" theme="sky"><div className="stack">
    <Link href="/game" className="btn btn--link" style={{ alignSelf: "flex-start" }}><ArrowLeft size={18} />Về sảnh game</Link>
    <header><h1 className="t-display">Sổ lỗi sai của game</h1><p>Câu trả lời sai ở Thủ môn bắt bóng và Giúp Gấu lấy mật. Trả lời đúng câu đó ở lượt sau thì câu tự rời sổ. Từ sai cũng đã vào <Link href="/tu-vung/kho">kho từ</Link> để ôn.</p></header>
    <MistakeList items={items.map((m) => ({ ...m, last_at: m.last_at.toISOString() }))} />
  </div></Shell>;
}
