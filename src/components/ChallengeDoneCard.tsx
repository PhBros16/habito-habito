"use client";

import { motion } from "motion/react";
import { addDays } from "@/lib/dates";
import { CHALLENGE_PRESETS, type ChallengeStatus } from "@/lib/challenge";
import { useFeedback } from "@/lib/useFeedback";
import { useHabits } from "@/lib/store";
import type { Habit } from "@/lib/types";
import { dias } from "@/lib/plural";

/** Mini meta cumprida: continuar como meta diária sem prazo ou começar um novo desafio. */
export function ChallengeDoneCard({ habit, status, today }: { habit: Habit; status: ChallengeStatus; today: string }) {
  const { updateHabit } = useHabits();
  const fb = useFeedback();
  const next = CHALLENGE_PRESETS.find((n) => n > status.days) ?? status.days;
  return (
    <motion.section
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="card mb-4 flex flex-col gap-3 p-5"
      style={{ borderRadius: 28 }}
      aria-label={`Desafio concluído: ${habit.name}`}
    >
      <div>
        <p className="text-[12px] uppercase tracking-wide text-muted">Desafio concluído</p>
        <h2 className="font-display text-xl leading-tight">
          {habit.emoji ?? "🌿"} {habit.name}: {dias(status.days)} cumpridos
        </h2>
        <p className="mt-1 text-[13px] text-muted">Você provou que consegue. O que vem agora?</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            updateHabit(habit.id, { challenge: undefined });
            fb("chime", 18);
          }}
          className="min-h-11 rounded-full px-5 text-[14px]"
          style={{ background: "var(--sage)", color: "var(--bg)" }}
        >
          Continuar sem prazo
        </button>
        <button
          type="button"
          onClick={() => {
            updateHabit(habit.id, { challenge: { days: next, start: addDays(today, 1) } });
            fb("plink", 10);
          }}
          className="min-h-11 rounded-full border border-line px-5 text-[14px]"
        >
          Novo desafio de {next} dias
        </button>
      </div>
    </motion.section>
  );
}
