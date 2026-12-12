"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHabits } from "@/lib/store";
import { useFeedback } from "@/lib/useFeedback";
import { dowOf, dueNow, emptyPlanner, isDone, itemsOn, toggleDone } from "@/lib/planner";

/** Cartão da tela Hoje: o que o Organizador pede para hoje, marcável sem sair da tela. */
export function PlannerToday({ today, onOpen }: { today: string; onOpen: () => void }) {
  const { settings, updateSettings } = useHabits();
  const fb = useFeedback();
  const p = settings.planner ?? emptyPlanner();
  const [nowMin, setNowMin] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });
  const [later, setLater] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    };
    const id = window.setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const list = itemsOn(p, dowOf(today));
  if (list.length === 0) return null;
  const done = list.filter((i) => isDone(p, i.id, today)).length;
  const shown = list.slice(0, 5);
  const due = dueNow(p, today, nowMin, later);
  return (
    <section className="card mb-4 flex flex-col gap-3 p-5" style={{ borderRadius: 28 }} aria-label="Organizador de hoje">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg leading-tight">No organizador hoje</h2>
          <p className="text-[13px] text-muted">{done === list.length ? "Tudo feito. Bom trabalho." : `${done} de ${list.length} feitos`}</p>
        </div>
        <button type="button" onClick={onOpen} className="min-h-11 px-2 text-[13px] text-muted underline underline-offset-2">
          Ver semana
        </button>
      </div>
      <AnimatePresence initial={false}>
        {due && (
          <motion.div
            key={due.id}
            role="status"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: "color-mix(in srgb, var(--sage) 16%, transparent)" }}>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] uppercase tracking-wide text-muted">Na hora · {due.time}</p>
                <p className="truncate text-[15px]">{due.title}</p>
              </div>
              <button type="button" onClick={() => setLater(new Set(later).add(due.id))} className="min-h-11 px-2 text-[13px] text-muted">
                Depois
              </button>
              <button
                type="button"
                onClick={() => {
                  updateSettings({ planner: toggleDone(p, due.id, today) });
                  fb("plink", 10);
                }}
                className="min-h-11 rounded-full px-4 text-[14px]"
                style={{ background: "var(--sage)", color: "var(--bg)" }}
              >
                Feito
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ul className="flex flex-col">
        {shown.map((it) => {
          const d = isDone(p, it.id, today);
          return (
            <li key={it.id}>
              <button
                type="button"
                aria-pressed={d}
                onClick={() => {
                  updateSettings({ planner: toggleDone(p, it.id, today) });
                  fb(d ? "ebb" : "plink", d ? 4 : 10);
                }}
                className="flex min-h-12 w-full items-center gap-3 text-left"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px]" style={{ borderColor: d ? "var(--sage)" : "var(--line)", background: d ? "var(--sage)" : "transparent" }}>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="var(--bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={false} animate={{ pathLength: d ? 1 : 0, opacity: d ? 1 : 0 }} transition={{ duration: 0.3 }} />
                  </svg>
                </span>
                {it.time && <span className="text-[12px] tabular-nums text-muted">{it.time}</span>}
                <span className="text-[15px]" style={{ color: d ? "var(--muted)" : "var(--ink)", textDecoration: d ? "line-through" : "none", textDecorationColor: "var(--line)" }}>
                  {it.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {list.length > shown.length && <p className="text-[12px] text-muted">+ {list.length - shown.length} na aba Semana</p>}
    </section>
  );
}
