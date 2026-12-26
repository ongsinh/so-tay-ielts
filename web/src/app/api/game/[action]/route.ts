import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { board, dropMistake, play, quit, start, state } from "@/lib/game/server";

const sid = z.string().uuid(), setId = z.string().regex(/^(B1|B2|C)-\d{2}$/), game = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(5), z.literal(6), z.literal(8)]);
const cell = z.tuple([z.number().int().min(0).max(7), z.number().int().min(0).max(7)]);
const input = z.discriminatedUnion("type", [
  z.object({ type: z.literal("answer"), i: z.number().int().min(0).max(20), choice: z.number().int().min(0).max(3) }),
  z.object({ type: z.literal("pair"), a: z.number().int().min(0).max(39), b: z.number().int().min(0).max(39) }),
  z.object({ type: z.literal("open"), cell, from: cell }),
  z.object({ type: z.literal("reply"), given: z.union([z.number().int().min(0).max(3), z.string().max(80), z.array(z.string().max(4)).max(8)]) }),
  z.object({ type: z.literal("honey"), from: cell }),
  z.object({ type: z.literal("order"), i: z.number().int().min(0).max(20), order: z.array(z.number().int().min(0).max(9)).max(8) }),
  z.object({ type: z.literal("hang"), t: z.number().int().min(0).max(19) }),
  z.object({ type: z.literal("drop"), i: z.number().int().min(0).max(20), at: z.number().int().min(0).max(40) }),
]);

export const POST = api(async ({ user, params, body }) => {
  switch (params.action) {
    case "bat-dau": { const b = z.object({ set: setId, game, fresh: z.boolean().default(false) }).parse(body); return start(user, b.set, b.game, b.fresh); }
    case "choi": { const b = z.object({ id: sid, input }).parse(body); return play(user, b.id, b.input); }
    case "thoat": return quit(user, z.object({ id: sid }).parse(body).id);
    case "trang-thai": return state(user, z.object({ id: sid }).parse(body).id);
    case "bo-loi": { await dropMistake(user.id, z.object({ item: z.string().max(20) }).parse(body).item); return { ok: true }; }
  }
  throw new ApiError(404, "Không có thao tác này.");
}, { name: "game", perMinute: 300 });

export const GET = api(async ({ user, params, req }) => {
  if (params.action !== "xep-hang") throw new ApiError(404, "Không có thao tác này.");
  const u = new URL(req.url);
  return { rows: await board(setId.parse(u.searchParams.get("set")), game.parse(Number(u.searchParams.get("game"))), user.id) };
}, { name: "game-board", perMinute: 60 });
