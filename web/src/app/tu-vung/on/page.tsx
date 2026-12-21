import { Shell } from "@/components/Shell";
import { VocabHead } from "@/components/vocab/Head";
import { Review } from "@/components/vocab/Review";
import { Empty } from "@/components/vocab/ui";
import { requireUser } from "@/lib/auth";
import { FORMS, type Form } from "@/lib/vocab/core";
import { session, type Scope } from "@/lib/vocab/server";
export const metadata = { title: "Ôn từ vựng" };
export default async function Page({ searchParams }: { searchParams: Promise<{ dang?: string; ds?: string; bo?: string; "pham-vi"?: string }> }) {
  const sp = await searchParams, form = FORMS.find((f) => f.id === sp.dang), scope = (["all", "weak"].includes(sp["pham-vi"] ?? "") ? sp["pham-vi"] : "due") as Scope, list = Number(sp.ds) || null, set = typeof sp.bo === "string" ? sp.bo : null;
  const qs = new URLSearchParams(Object.entries(sp).filter((x): x is [string, string] => typeof x[1] === "string")).toString(), here = `/tu-vung/on${qs ? `?${qs}` : ""}`, u = await requireUser(here), cards = await session(u, { form: (form?.id ?? "mix") as Form | "mix", list, set, scope });
  const back = set ? `/tu-vung/bo/${set}` : list ? `/tu-vung/kho?ds=${list}` : "/tu-vung", title = `${scope === "due" ? "Ôn từ đến hạn" : scope === "weak" ? "Luyện từ hay sai" : "Luyện tự do"}${form ? `: ${form.name.toLowerCase()}` : ""}`;
  return <Shell user={u} active="/tu-vung" theme="lavender">{cards.length ? <Review cards={cards} title={title} back={back} again={here} /> : <div className="stack"><VocabHead active="/tu-vung" title="Ôn từ vựng" /><section className="card">{scope === "weak" ? <Empty title="Chưa có từ nào hay sai" text="Từ bạn trả lời sai khi ôn sẽ được gom ở đây." href="/tu-vung" cta="Về Từ vựng" /> : <Empty title="Không còn từ nào cần ôn lúc này" text="Học thêm một bộ từ, hoặc quay lại vào ngày mai." href="/tu-vung/bo" cta="Chọn bộ từ" />}</section></div>}</Shell>;
}
