"use client";
// Hai cách chạy lượt chơi: "remote" cho học viên (máy chủ giữ đáp án và chấm), "local" cho khách chơi thử (không lưu).
import { call } from "@/lib/client";
import { act, build, GAME_SECONDS, init, review, stop, totalOf, view, type GameNo, type Input, type Plan, type Res, type SetData, type State } from "@/lib/game/engine";
import type { Final, Payload } from "@/lib/game/server";

export type Step = Payload & { res: Res };
export type Driver = { start(fresh: boolean): Promise<Payload>; act(input: Input): Promise<Step>; quit(): Promise<Payload>; state(): Promise<Payload> };

export function remote(set: string, game: GameNo, resume: Payload | null): Driver {
  let id = resume?.id ?? "";
  const keep = (p: Payload) => { id = p.id; return p; };
  return {
    start: async (fresh) => keep(await call<Payload>("/api/game/bat-dau", { set, game, fresh })),
    act: (input) => call<Step>("/api/game/choi", { id, input }),
    quit: () => call<Payload>("/api/game/thoat", { id }),
    state: () => call<Payload>("/api/game/trang-thai", { id }),
  };
}

export function local(set: SetData, game: GameNo, maps: string[][]): Driver {
  let plan: Plan, st: State, started = 0, final: Final | null = null;
  const pack = (): Payload => ({ id: "khach", game, set: set.id, deadline: new Date(started + GAME_SECONDS * 1000).toISOString(), now: new Date().toISOString(), view: view(plan, st), final });
  const end = () => {
    const seconds = Math.min(GAME_SECONDS, Math.ceil((Date.now() - started) / 1000));
    final = { score: st.score, seconds, reason: st.end!, record: false, best: st.score, xp: 0, saved: 0, correct: st.correct, total: totalOf(plan), review: review(plan, st) };
  };
  const late = () => Date.now() >= started + GAME_SECONDS * 1000;
  return {
    async start() { plan = build(game, set, maps); st = init(plan); started = Date.now(); final = null; return pack(); },
    async act(input) {
      if (final) return { ...pack(), res: {} };
      if (late()) { st = stop(plan, st, "time_up"); end(); return { ...pack(), res: {} }; }
      const o = act(plan, st, input); st = o.s;
      if (st.end) end();
      return { ...pack(), res: o.res };
    },
    async quit() { if (!final) { st = stop(plan, st, "quit"); end(); } return pack(); },
    async state() { if (!final && late()) { st = stop(plan, st, "time_up"); end(); } return pack(); },
  };
}
