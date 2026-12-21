import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Learn } from "@/components/vocab/Learn";
import { Empty } from "@/components/vocab/ui";
import { requireUser } from "@/lib/auth";
import { learnBatch, setTheme } from "@/lib/vocab/server";
export const metadata = { title: "Học bộ từ" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug, u = await requireUser(`/tu-vung/hoc/${encodeURIComponent(slug)}`), b = await learnBatch(u, slug); if (!b) notFound();
  return <Shell user={u} active="/tu-vung" theme={setTheme(b.set.grp)}>{b.words.length ? <Learn set={b.set} words={b.words} /> : <section className="card"><Empty title={`Bạn đã học hết bộ “${b.set.name}”`} text="Từ trong bộ sẽ quay lại đúng ngày cần ôn." href="/tu-vung/bo" cta="Chọn bộ khác" /></section>}</Shell>;
}
