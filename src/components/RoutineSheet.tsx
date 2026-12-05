"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sheet } from "./Sheet";
import { accentColor, accentSoft } from "./habits/shared";
import { unitFor } from "@/lib/units";
import { useFeedback } from "@/lib/useFeedback";
import type { Habit } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  habits: Habit[]; // pendentes, na ordem da rotina
  onSet: (h: Habit, value: number) => void;
}

const fmt = (n: number) => String(n).replace(".", ",");

/** Rotina guiada: um hábito por vez, com a versão mínima sempre à mão. */
export function RoutineSheet({ open, onClose, title, habits, onSet }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {open && <Steps habits={habits} onSet={onSet} onClose={onClose} />}
    </Sheet>
  );
}

function Steps({ habits, onSet, onClose }: Omit<Props, "open" | "title">) {
  // a lista é fotografada ao abrir: marcar um hábito não faz o passo sumir debaixo do dedo
  const [list] = useState(habits);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(0);
  const fb = useFeedback();
  const h = list[i];

  const next = (completed: boolean) => {
    if (completed) setDone((d) => d + 1);
    setI((x) => x + 1);
  };

  if (!h) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-2 text-center">
        <p className="text-5xl" aria-hidden>🌿</p>
        <p className="font-display mt-3 text-2xl">{done > 0 ? "Rotina feita." : "Tudo bem por hoje."}</p>
        <p className="mt-1 text-sm text-muted">{done > 0 ? `${done} de ${list.length} no seu ritmo.` : "Os hábitos esperam por você."}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-14 w-full rounded-full text-[16px] font-medium"
          style={{ background: "var(--ink)", color: "var(--bg)" }}
        >
          Fechar
        </button>
      </motion.div>
    );
  }

  const color = accentColor(h.accent);
  const unitOf = (n: number) => (h.kind === "check" ? "" : ` ${unitFor(n, h.unit)}`);
  const hasTwo = h.minimum < h.target;
  const set = (v: number) => {
    onSet(h, v);
    fb("stamp", 12);
    next(true);
  };

  return (
    <div>
      <div className="mb-5 flex justify-center gap-1.5" aria-label={`Passo ${i + 1} de ${list.length}`}>
        {list.map((x, k) => (
          <span
            key={x.id}
            className="h-1.5 rounded-full transition-all duration-300"
            style={{ width: k === i ? 28 : 10, background: k < i ? color : k === i ? color : "var(--line)", opacity: k < i ? 0.45 : 1 }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={h.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <span
            className="mx-auto grid h-24 w-24 place-items-center rounded-full text-5xl"
            style={{ background: accentSoft(h.accent, 22) }}
            aria-hidden
          >
            {h.emoji ?? "🌿"}
          </span>
          <h3 className="font-display mt-4 text-3xl">{h.name}</h3>
          {h.after && list.find((x) => x.id === h.after) && <p className="mt-1 text-sm text-muted">↳ depois de {list.find((x) => x.id === h.after)!.name}</p>}
          {h.anchor && <p className="mt-1 text-sm text-muted">↳ {h.anchor}</p>}
          {h.identity && <p className="mt-1 text-sm italic text-muted">{h.identity}</p>}

          <div className="mt-6 flex flex-col gap-2.5">
            {hasTwo ? (
              <>
                <button
                  type="button"
                  onClick={() => set(h.minimum)}
                  className="min-h-14 rounded-full border text-[16px]"
                  style={{ borderColor: color }}
                >
                  {h.kind === "check" ? h.minLabel || "Versão mínima" : `Só o mínimo · ${fmt(h.minimum)}${unitOf(h.minimum)}`}
                </button>
                <button
                  type="button"
                  onClick={() => set(h.target)}
                  className="min-h-14 rounded-full text-[16px] font-medium"
                  style={{ background: color, color: "var(--bg)" }}
                >
                  {h.kind === "check" ? h.idealLabel || "Ideal" : `Meta cheia · ${fmt(h.target)}${unitOf(h.target)}`}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => set(h.target)}
                className="min-h-14 rounded-full text-[16px] font-medium"
                style={{ background: color, color: "var(--bg)" }}
              >
                {h.kind === "check" ? "Feito" : `Registrar ${fmt(h.target)}${unitOf(h.target)}`}
              </button>
            )}
            <button type="button" onClick={() => next(false)} className="min-h-12 text-[15px] text-muted">
              Pular por agora
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
