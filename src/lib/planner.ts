import { addDays, parseKey } from "./dates";
import { mondayOf } from "./stats";

/** Um afazer que se repete em certos dias da semana (0 = domingo … 6 = sábado, como nos hábitos). */
export interface PlanItem {
  id: string;
  title: string;
  days: number[];
  /** HH:MM opcional: ordena o dia e aparece ao lado do afazer */
  time?: string;
}

export interface Planner {
  items: PlanItem[];
  /** "itemId:YYYY-MM-DD" -> feito */
  done: Record<string, true>;
}

export const emptyPlanner = (): Planner => ({ items: [], done: {} });

/** Segunda a domingo, na ordem em que a semana é exibida. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const DAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const DAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export const dowOf = (date: string) => parseKey(date).getDay();

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

/** "javascript, inglês e sql" -> ["javascript", "inglês", "sql"] (vírgula, ponto e vírgula ou quebra de linha). */
export function parseTitles(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/[,;\n]+/)) {
    const t = raw.trim().replace(/^(e|\+|-)\s+/i, "");
    if (!t) continue;
    const k = norm(t);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t.charAt(0).toUpperCase() + t.slice(1));
  }
  return out;
}

export const itemsOn = (p: Planner, dow: number) =>
  p.items
    .filter((i) => i.days.includes(dow))
    .map((i, idx) => ({ i, idx }))
    .sort((a, b) => (a.i.time ?? "99:99").localeCompare(b.i.time ?? "99:99") || a.idx - b.idx)
    .map((x) => x.i);

export const setTime = (p: Planner, id: string, time: string | undefined): Planner => ({
  ...p,
  items: p.items.map((i) => (i.id === id ? { ...i, time: time || undefined } : i)),
});
export const isDone = (p: Planner, id: string, date: string) => !!p.done[`${id}:${date}`];

/** Dia -> texto "a, b, c" para preencher o montador da semana. */
export function rowsOf(p: Planner): Record<number, string> {
  const rows: Record<number, string> = {};
  for (const d of WEEK_ORDER) rows[d] = itemsOn(p, d).map((i) => i.title).join(", ");
  return rows;
}

/**
 * Reconstrói os afazeres a partir do texto de cada dia. Mantém o id (e o que já foi feito) de quem tem o
 * mesmo nome; junta dias do mesmo título; remove quem sumiu de todos os dias.
 */
export function buildFromRows(prev: Planner, rows: Record<number, string>): Planner {
  const byTitle = new Map<string, PlanItem>();
  const old = new Map(prev.items.map((i) => [norm(i.title), i]));
  for (const d of WEEK_ORDER) {
    for (const title of parseTitles(rows[d] ?? "")) {
      const k = norm(title);
      const cur = byTitle.get(k);
      if (cur) cur.days.push(d);
      else byTitle.set(k, { id: old.get(k)?.id ?? uid(), title: old.get(k)?.title ?? title, days: [d], time: old.get(k)?.time });
    }
  }
  const items = [...byTitle.values()].map((i) => ({ ...i, days: [...i.days].sort((a, b) => a - b) }));
  const ids = new Set(items.map((i) => i.id));
  const done: Planner["done"] = {};
  for (const k of Object.keys(prev.done)) if (ids.has(k.split(":")[0])) done[k] = true;
  return { items, done };
}

/** Acrescenta um título a um dia (junta com o afazer existente de mesmo nome). */
export function addToDay(p: Planner, title: string, dow: number): Planner {
  const titles = parseTitles(title);
  let next = p;
  for (const t of titles) {
    const k = norm(t);
    const hit = next.items.find((i) => norm(i.title) === k);
    next = hit
      ? { ...next, items: next.items.map((i) => (i === hit && !i.days.includes(dow) ? { ...i, days: [...i.days, dow].sort((a, b) => a - b) } : i)) }
      : { ...next, items: [...next.items, { id: uid(), title: t, days: [dow] }] };
  }
  return next;
}

/** Tira o afazer só deste dia da semana (se era o único dia, ele some de vez). */
export function removeFromDay(p: Planner, id: string, dow: number): Planner {
  const items = p.items
    .map((i) => (i.id === id ? { ...i, days: i.days.filter((d) => d !== dow) } : i))
    .filter((i) => i.days.length > 0);
  const ids = new Set(items.map((i) => i.id));
  const done: Planner["done"] = {};
  for (const k of Object.keys(p.done)) if (ids.has(k.split(":")[0])) done[k] = true;
  return { items, done };
}

/** Copia os afazeres de um dia para outros dias. */
export function copyDay(p: Planner, from: number, to: number[]): Planner {
  return {
    ...p,
    items: p.items.map((i) =>
      i.days.includes(from) ? { ...i, days: [...new Set([...i.days, ...to])].sort((a, b) => a - b) } : i
    ),
  };
}

export const toggleDone = (p: Planner, id: string, date: string): Planner => {
  const key = `${id}:${date}`;
  const done = { ...p.done };
  if (done[key]) delete done[key];
  else done[key] = true;
  return { ...p, done };
};

export interface DayStat {
  date: string;
  dow: number;
  total: number;
  done: number;
}

/** Segunda a domingo da semana que contém `anchor`, com o andamento de cada dia. */
export function weekStats(p: Planner, anchor: string): DayStat[] {
  const monday = mondayOf(anchor);
  return WEEK_ORDER.map((dow, i) => {
    const date = addDays(monday, i);
    const list = itemsOn(p, dow);
    return { date, dow, total: list.length, done: list.filter((it) => isDone(p, it.id, date)).length };
  });
}

export interface SubjectStat {
  id: string;
  title: string;
  /** um item por dia planejado, em ordem de semana */
  cells: { date: string; dow: number; done: boolean }[];
}

/** Por assunto: em quais dias da semana ele aparece e em quais foi feito. */
export function subjectStats(p: Planner, anchor: string): SubjectStat[] {
  const monday = mondayOf(anchor);
  return p.items
    .map((it) => ({
      id: it.id,
      title: it.title,
      cells: WEEK_ORDER.map((dow, i) => ({ dow, date: addDays(monday, i) }))
        .filter((c) => it.days.includes(c.dow))
        .map((c) => ({ ...c, done: isDone(p, it.id, c.date) })),
    }))
    .sort((a, b) => b.cells.length - a.cells.length || a.title.localeCompare(b.title));
}

/** Janela (em minutos) em que um item com horário continua "da hora" depois de começar. */
export const DUE_WINDOW = 60;

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/**
 * O item que está na hora agora: tem horário, já começou há menos de DUE_WINDOW minutos, não foi feito
 * hoje e não foi dispensado. Se houver mais de um, o que começou por último.
 */
export function dueNow(p: Planner, date: string, nowMin: number, dismissed: ReadonlySet<string> = new Set()): PlanItem | null {
  const due = itemsOn(p, dowOf(date)).filter((i) => {
    if (!i.time || isDone(p, i.id, date) || dismissed.has(i.id)) return false;
    const d = nowMin - toMin(i.time);
    return d >= 0 && d < DUE_WINDOW;
  });
  return due.length ? due[due.length - 1] : null;
}
