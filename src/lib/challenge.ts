import { addDays } from "./dates";
import { levelOf, type Habit } from "./types";

export const CHALLENGE_PRESETS = [7, 14, 21, 30, 60, 90] as const;

export interface ChallengeStatus {
  /** dias em que o mínimo foi cumprido desde o início */
  done: number;
  days: number;
  left: number;
  pct: number;
  /** dia do desafio (1 = primeiro dia); 0 se ainda não começou */
  dayNo: number;
  complete: boolean;
  /** quando começa no futuro */
  upcoming: boolean;
}

/**
 * Progresso de uma mini meta. Conta os dias em que o hábito chegou pelo menos ao mínimo (sem exigir sequência),
 * então um dia ruim não derruba o desafio: ele só leva um pouco mais de tempo.
 */
export function challengeStatus(h: Habit, today: string, get: (id: string, date: string) => number): ChallengeStatus | null {
  const c = h.challenge;
  if (!c || c.days < 1) return null;
  let done = 0;
  let dayNo = 0;
  for (let d = c.start, i = 0; d <= today && i < 800; d = addDays(d, 1), i++) {
    dayNo = i + 1;
    if (levelOf(h, get(h.id, d)) >= 1) done++;
  }
  const left = Math.max(0, c.days - done);
  return { done, days: c.days, left, pct: Math.min(1, done / c.days), dayNo, complete: done >= c.days, upcoming: c.start > today };
}
