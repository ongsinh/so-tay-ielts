import { notFound, redirect } from "next/navigation";
import { Play } from "@/components/game/Play";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { gameBySlug, SAMPLE_SET } from "@/lib/game/meta";
import { current, sampleSet, setInfo } from "@/lib/game/server";

type P = { params: Promise<{ set: string; slug: string }> };
export async function generateMetadata({ params }: P) { const { slug } = await params; return { title: gameBySlug(slug)?.name ?? "Game" }; }
export default async function Page({ params }: P) {
  const { set: id, slug } = await params, meta = gameBySlug(slug);
  if (!meta || !/^(B1|B2|C)-\d{2}$/.test(id)) notFound();
  const [u, set] = await Promise.all([getUser(), setInfo(id)]);
  if (!set || set.status !== "published") notFound();
  const info = { id: set.id, topic_en: set.topic_en, topic_vi: set.topic_vi };
  if (!u) {
    // Khách chỉ chơi thử bộ mẫu, chạy ngay trên trình duyệt và không lưu (mục 3)
    if (id !== SAMPLE_SET) redirect(`/auth/login?redirect=${encodeURIComponent(`/game/${id}/${slug}`)}`);
    const [sample, maps] = await Promise.all([sampleSet(id), meta.g === 3 ? q<{ rows: string[] }>("select rows from gm_maps where status='published'") : Promise.resolve([])]);
    return <Play user={null} set={info} game={meta.g} resume={null} sample={sample!} maps={maps.map((m) => m.rows)} />;
  }
  return <Play user={{ name: u.name }} set={info} game={meta.g} resume={await current(u, id, meta.g)} />;
}
