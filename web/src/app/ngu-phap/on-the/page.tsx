import { CardSession } from "@/components/grammar/Study";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { one } from "@/lib/db";
export const metadata = { title: "Ôn thẻ từ" };
export default async function Page({ searchParams }: { searchParams: Promise<{ "chu-de"?: string }> }) {
  const code = (await searchParams)["chu-de"], user = await requireUser(code ? `/ngu-phap/on-the?chu-de=${encodeURIComponent(code)}` : "/ngu-phap/on-the");
  const l = code ? await one("select vocab,name_vi from g_lessons where vocab=$1", [code]) : null;
  return <Shell user={user} active="/ngu-phap" theme="lavender"><CardSession vocab={l?.vocab ?? null} name={l?.name_vi ?? "Ôn thẻ đến hạn"} /></Shell>;
}
