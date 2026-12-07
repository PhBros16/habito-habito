"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sheet } from "./Sheet";
import { useHabits } from "@/lib/store";
import { useFeedback } from "@/lib/useFeedback";
import { addDays, dayNumber, parseKey } from "@/lib/dates";
import { levelOf } from "@/lib/types";
import {
  DAY_NAMES,
  DAY_SHORT,
  WEEK_ORDER,
  addToDay,
  buildFromRows,
  copyDay,
  dowOf,
  emptyPlanner,
  isDone,
  itemsOn,
  removeFromDay,
  rowsOf,
  setTime,
  subjectStats,
  toggleDone,
  weekStats,
  type Planner,
} from "@/lib/planner";
import { mondayOf } from "@/lib/stats";

const monthName = (k: string) => new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(parseKey(k));

function rangeLabel(monday: string) {
  const end = addDays(monday, 6);
  const a = dayNumber(monday);
  const b = dayNumber(end);
  return monthName(monday) === monthName(end) ? `${a} a ${b} de ${monthName(end)}` : `${a} de ${monthName(monday)} a ${b} de ${monthName(end)}`;
}

function Ring({ done, total, size = 30, active }: { done: number; total: number; size?: number; active?: boolean }) {
  const r = (size - 5) / 2;
  const c = 2 * Math.PI * r;
  const f = total ? done / total : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={total ? 0.18 : 0.08} strokeWidth="2.6" />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={active ? "var(--bg)" : "var(--sage)"}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: c * (1 - f) }}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
        style={{ rotate: -90, transformOrigin: "50% 50%" }}
      />
    </svg>
  );
}

export function PlannerPage({ today }: { today: string }) {
  const { settings, updateSettings, habits, getValue } = useHabits();
  const fb = useFeedback();
  const planner: Planner = settings.planner ?? emptyPlanner();
  const save = (p: Planner) => updateSettings({ planner: p });

  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(today);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [builderOpen, setBuilderOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);

  const monday = mondayOf(anchor);
  const week = useMemo(() => weekStats(planner, anchor), [planner, anchor]);
  const subjects = useMemo(() => subjectStats(planner, anchor), [planner, anchor]);
  const dow = dowOf(selected);
  const list = itemsOn(planner, dow);
  const doneCount = list.filter((i) => isDone(planner, i.id, selected)).length;
  const weekTotal = week.reduce((s, d) => s + d.total, 0);
  const weekDone = week.reduce((s, d) => s + d.done, 0);
  const dayHabits = habits.filter((h) => !h.days?.length || h.days.includes(dow));
  const empty = planner.items.length === 0;

  const go = (n: number) => {
    const next = addDays(monday, n * 7);
    setAnchor(next);
    setSelected(addDays(next, (dowOf(selected) + 6) % 7));
    fb("tick", 4);
  };

  const toggle = (id: string) => {
    const was = isDone(planner, id, selected);
    save(toggleDone(planner, id, selected));
    fb(was ? "ebb" : "plink", was ? 4 : 10);
  };

  const add = () => {
    if (!draft.trim()) return;
    save(addToDay(planner, draft, dow));
    setDraft("");
    fb("pop", 6);
  };

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="font-display text-[clamp(1.85rem,9vw,2.25rem)] leading-tight">Organizador</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Sua semana inteira num lugar: o que estudar, treinar ou resolver em cada dia, além das metas dos hábitos.
        </p>
      </header>

      {empty ? (
        <div className="card flex flex-col gap-4 p-5" style={{ borderRadius: 28 }}>
          <div className="flex flex-col gap-1.5 text-[14px] leading-relaxed text-muted">
            <p className="text-[15px] text-ink">Monte a semana em um minuto. Por exemplo:</p>
            <p>
              <b className="font-medium text-ink">Segunda</b> · JavaScript, Inglês, Faculdade, SQL
            </p>
            <p>
              <b className="font-medium text-ink">Terça</b> · Italiano, JavaScript, SQL
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBuilderOpen(true)}
            className="min-h-12 rounded-full px-5 text-[15px] font-medium"
            style={{ background: "var(--ink)", color: "var(--bg)" }}
          >
            Montar a minha semana
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Semana anterior" onClick={() => go(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-line">
              ‹
            </button>
            <button
              type="button"
              onClick={() => {
                setAnchor(today);
                setSelected(today);
              }}
              className="text-center"
              aria-label="Voltar para esta semana"
            >
              <span className="block text-[15px]">{rangeLabel(monday)}</span>
              <span className="block text-[12px] text-muted">
                {monday === mondayOf(today) ? "Esta semana" : "Toque para voltar a esta semana"} · {weekDone} de {weekTotal}
              </span>
            </button>
            <button type="button" aria-label="Próxima semana" onClick={() => go(1)} className="grid h-11 w-11 place-items-center rounded-full border border-line">
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5" role="tablist" aria-label="Dias da semana">
            {week.map((d) => {
              const active = d.date === selected;
              return (
                <button
                  key={d.date}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${DAY_NAMES[d.dow]}, ${d.done} de ${d.total}`}
                  onClick={() => {
                    setSelected(d.date);
                    fb("tick", 3);
                  }}
                  className="relative flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-2xl py-2"
                  style={{ color: active ? "var(--bg)" : "var(--ink)" }}
                >
                  {active && <motion.span layoutId="plan-day" className="absolute inset-0 rounded-2xl" style={{ background: "var(--ink)" }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="relative text-[11px] uppercase tracking-wide opacity-70">{DAY_SHORT[d.dow]}</span>
                  <span className="relative text-[15px] font-medium">{dayNumber(d.date)}</span>
                  <span className="relative">
                    <Ring done={d.done} total={d.total} size={22} active={active} />
                  </span>
                  {d.date === today && <i className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full" style={{ background: active ? "var(--bg)" : "var(--sage)" }} />}
                </button>
              );
            })}
          </div>

          <section className="card flex flex-col gap-4 p-5" style={{ borderRadius: 28 }} aria-label={DAY_NAMES[dow]}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl leading-tight">
                  {DAY_NAMES[dow]}
                  {selected === today && <span className="ml-2 text-[13px] text-muted">hoje</span>}
                </h2>
                <p className="mt-0.5 text-[13px] text-muted">
                  {list.length === 0 ? "Nada planejado" : `${doneCount} de ${list.length} feitos`}
                </p>
              </div>
              {list.length > 0 && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => setCopyOpen(true)} className="min-h-11 rounded-full px-3 text-[13px] text-muted underline underline-offset-2">
                    Copiar
                  </button>
                  <button type="button" aria-pressed={editing} onClick={() => setEditing((e) => !e)} className="min-h-11 rounded-full px-3 text-[13px] text-muted underline underline-offset-2">
                    {editing ? "Pronto" : "Editar"}
                  </button>
                </div>
              )}
            </div>

            {list.length > 0 && (
              <span className="-mt-2 block h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                <motion.span className="block h-full rounded-full" style={{ background: "var(--sage)" }} initial={false} animate={{ width: `${(doneCount / list.length) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
              </span>
            )}

            <ul className="flex flex-col">
              <AnimatePresence initial={false}>
                {list.map((it) => {
                  const done = isDone(planner, it.id, selected);
                  return (
                    <motion.li key={it.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -12 }} className="flex items-center gap-3">
                      <button type="button" onClick={() => toggle(it.id)} aria-pressed={done} className="flex min-h-12 flex-1 items-center gap-3 text-left">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px]" style={{ borderColor: done ? "var(--sage)" : "var(--line)", background: done ? "var(--sage)" : "transparent" }}>
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={false} animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }} transition={{ duration: 0.3 }} />
                          </svg>
                        </span>
                        {it.time && !editing && <span className="text-[12px] tabular-nums text-muted">{it.time}</span>}
                        <span className="min-w-0 flex-1 text-[16px] transition-colors" style={{ color: done ? "var(--muted)" : "var(--ink)", textDecoration: done ? "line-through" : "none", textDecorationColor: "var(--line)" }}>
                          {it.title}
                        </span>
                      </button>
                      {editing && (
                        <input
                          type="time"
                          value={it.time ?? ""}
                          onChange={(e) => save(setTime(planner, it.id, e.target.value))}
                          aria-label={`Horário de ${it.title}`}
                          className="h-10 w-[92px] rounded-xl border border-line bg-transparent px-2 text-[13px] tabular-nums outline-none focus:border-sage"
                        />
                      )}
                      {editing && (
                        <button type="button" aria-label={`Tirar ${it.title} de ${DAY_NAMES[dow]}`} onClick={() => { save(removeFromDay(planner, it.id, dow)); fb("ebb", 4); }} className="grid h-11 w-11 place-items-center text-muted">
                          ✕
                        </button>
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                add();
              }}
              className="flex items-center gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Adicionar à ${DAY_NAMES[dow].toLowerCase()}…`}
                aria-label={`Adicionar afazer a ${DAY_NAMES[dow]}`}
                className="min-w-0 flex-1 rounded-2xl border border-line bg-transparent px-4 py-3 text-[15px] outline-none focus:border-sage"
              />
              <button type="submit" disabled={!draft.trim()} aria-label="Adicionar" className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-lg disabled:opacity-40" style={{ background: "var(--ink)", color: "var(--bg)" }}>
                +
              </button>
            </form>
          </section>

          {dayHabits.length > 0 && (
            <section className="flex flex-col gap-2" aria-label="Hábitos do dia">
              <h3 className="text-sm text-muted">Seus hábitos neste dia</h3>
              <div className="flex flex-wrap gap-2">
                {dayHabits.map((h) => {
                  const lvl = levelOf(h, getValue(h.id, selected));
                  return (
                    <span key={h.id} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[13px]" style={{ color: lvl ? "var(--ink)" : "var(--muted)" }}>
                      <i className="block h-2 w-2 rounded-full" style={{ background: lvl === 2 ? "var(--sage)" : lvl === 1 ? "var(--sand)" : "var(--line)" }} />
                      {h.name}
                    </span>
                  );
                })}
              </div>
            </section>
          )}

          <section className="flex flex-col gap-3" aria-label="Visão da semana">
            <h3 className="text-sm text-muted">Visão da semana por assunto</h3>
            <ul className="card flex flex-col divide-y divide-line px-4" style={{ borderRadius: 24 }}>
              {subjects.map((s) => {
                const d = s.cells.filter((c) => c.done).length;
                return (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <span className="min-w-0 flex-1 truncate text-[15px]">{s.title}</span>
                    <span className="flex items-center gap-1.5" aria-hidden>
                      {s.cells.map((c) => (
                        <motion.i key={c.date} className="block h-3 w-3 rounded-full border" style={{ borderColor: c.done ? "var(--sage)" : "var(--line)" }} initial={false} animate={{ background: c.done ? "var(--sage)" : "transparent", scale: c.date === selected ? 1.25 : 1 }} />
                      ))}
                    </span>
                    <span className="w-9 text-right text-[12px] tabular-nums text-muted">
                      {d}/{s.cells.length}
                    </span>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setBuilderOpen(true)} className="min-h-11 self-start rounded-full border border-line px-4 text-[14px]">
              Montar a semana
            </button>
          </section>
        </>
      )}

      <WeekBuilder open={builderOpen} onClose={() => setBuilderOpen(false)} planner={planner} onSave={(p) => { save(p); fb("goal", 12); }} />
      <CopySheet open={copyOpen} from={dow} onClose={() => setCopyOpen(false)} onCopy={(to) => { save(copyDay(planner, dow, to)); setCopyOpen(false); fb("pop", 8); }} />
    </div>
  );
}

function WeekBuilder({ open, onClose, planner, onSave }: { open: boolean; onClose: () => void; planner: Planner; onSave: (p: Planner) => void }) {
  const [rows, setRows] = useState<Record<number, string>>(() => rowsOf(planner));
  const [seen, setSeen] = useState(open);
  // ao abrir, recarrega do que está salvo
  if (open !== seen) {
    setSeen(open);
    if (open) setRows(rowsOf(planner));
  }
  return (
    <Sheet open={open} onClose={onClose} title="Montar a semana">
      <div className="flex flex-col gap-4 pb-2">
        <p className="text-[14px] leading-relaxed text-muted">
          Escreva o que cada dia pede, separado por vírgula. O que se repete em vários dias é reconhecido pelo nome.
        </p>
        {WEEK_ORDER.map((d) => (
          <label key={d} className="flex flex-col gap-1.5">
            <span className="text-sm text-muted">{DAY_NAMES[d]}</span>
            <input
              value={rows[d] ?? ""}
              onChange={(e) => setRows((r) => ({ ...r, [d]: e.target.value }))}
              placeholder={d === 1 ? "JavaScript, Inglês, Faculdade, SQL" : d === 2 ? "Italiano, JavaScript, SQL" : "Nada por enquanto"}
              className="w-full rounded-2xl border border-line bg-transparent px-4 py-3 outline-none focus:border-sage"
            />
          </label>
        ))}
        <button
          type="button"
          onClick={() => {
            onSave(buildFromRows(planner, rows));
            onClose();
          }}
          className="min-h-12 rounded-full px-5 text-[15px] font-medium"
          style={{ background: "var(--ink)", color: "var(--bg)" }}
        >
          Salvar a semana
        </button>
      </div>
    </Sheet>
  );
}

function CopySheet({ open, from, onClose, onCopy }: { open: boolean; from: number; onClose: () => void; onCopy: (to: number[]) => void }) {
  const [to, setTo] = useState<number[]>([]);
  const [seen, setSeen] = useState(open);
  if (open !== seen) {
    setSeen(open);
    if (open) setTo([]);
  }
  const pick = (d: number) => setTo((t) => (t.includes(d) ? t.filter((x) => x !== d) : [...t, d]));
  return (
    <Sheet open={open} onClose={onClose} title={`Copiar ${DAY_NAMES[from].toLowerCase()}`}>
      <div className="flex flex-col gap-4 pb-2">
        <p className="text-[14px] text-muted">Os afazeres de {DAY_NAMES[from].toLowerCase()} também passam a valer nos dias escolhidos.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Copiar para">
          {WEEK_ORDER.filter((d) => d !== from).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={to.includes(d)}
              onClick={() => pick(d)}
              className="min-h-11 rounded-full border px-4 text-[14px] transition-colors"
              style={{ borderColor: to.includes(d) ? "var(--sage)" : "var(--line)", background: to.includes(d) ? "color-mix(in srgb, var(--sage) 16%, transparent)" : "transparent" }}
            >
              {DAY_NAMES[d]}
            </button>
          ))}
        </div>
        <button type="button" disabled={!to.length} onClick={() => onCopy(to)} className="min-h-12 rounded-full px-5 text-[15px] font-medium disabled:opacity-40" style={{ background: "var(--ink)", color: "var(--bg)" }}>
          Copiar
        </button>
      </div>
    </Sheet>
  );
}
