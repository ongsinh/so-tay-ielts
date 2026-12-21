import { waitUntil } from "@vercel/functions";
import { z } from "zod";
import { api, errorBody } from "@/lib/api";
import { addVideo } from "@/lib/ingest";
export const maxDuration = 300;
const S = z.object({ url: z.string().trim().min(1).max(300), transcript: z.string().max(400_000).optional(), transcriptVi: z.string().max(400_000).optional(), duration: z.number().positive().max(200_000).optional(), asLibrary: z.boolean().optional() });
/** Trả về từng dòng JSON: các bước đang làm, rồi kết quả hoặc lỗi. Người dùng rời trang thì bài vẫn được tạo tiếp. */
export const POST = api(async ({ user, body }) => {
  const b = S.parse(body), enc = new TextEncoder();
  return new Response(new ReadableStream({
    start(ctl) {
      const send = (x: unknown) => { try { ctl.enqueue(enc.encode(JSON.stringify(x) + "\n")); } catch { /* người dùng đã rời trang */ } };
      const beat = setInterval(() => send({ step: "wait" }), 15_000);
      waitUntil(addVideo(user, b, send).then((r) => send({ result: r }), (e) => { const x = errorBody("add-video", e); send({ status: x.status, ...x.body }); })
        .finally(() => { clearInterval(beat); try { ctl.close(); } catch { /* đã đóng */ } }));
    },
  }), { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store, no-transform" } });
}, { name: "add-video", perMinute: 6 });
