import { Shell } from "@/components/Shell";
import { VocabHead } from "@/components/vocab/Head";
import { Store } from "@/components/vocab/Store";
import { requireUser } from "@/lib/auth";
import { myLists, prefs, storeWords } from "@/lib/vocab/server";
export const metadata = { title: "Kho từ của tôi" };
export default async function Page({ searchParams }: { searchParams: Promise<{ ds?: string }> }) {
  const u = await requireUser("/tu-vung/kho"), id = Number((await searchParams).ds), [words, lists, p] = await Promise.all([storeWords(u.id), myLists(u.id), prefs(u.id)]);
  return <Shell user={u} active="/tu-vung" theme="lavender"><div className="stack"><VocabHead active="/tu-vung/kho" title="Kho từ của tôi" /><Store key={id || 0} words={words} lists={lists} list={lists.find((l) => l.id === id) ?? null} ai={p.ai} /></div></Shell>;
}
