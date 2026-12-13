export type Period = "day" | "week" | "month";
export type HabitKind = "check" | "counter" | "progress";
export type NumericVisualKey =
  | "glass"
  | "book"
  | "ring"
  | "beads"
  | "moon"
  | "plant"
  | "steps"
  | "jar"
  | "flame"
  | "weights"
  | "hourglass"
  | "heart"
  | "track"
  | "lotus"
  | "mountain"
  | "runner"
  | "zen"
  | "notebook"
  | "rocket"
  | "swimmer"
  | "bike"
  | "cup"
  | "apple"
  | "sun"
  | "music"
  | "palette"
  | "code"
  | "paw"
  | "breath"
  | "battery"
  | "house"
  | "tooth"
  | "phone"
  | "walker"
  | "tree"
  | "skate"
  | "pushup"
  | "pot";
export type CheckVisualKey = "stamp" | "sunrise" | "lamp" | "shield" | "pill" | "sparkle";
export type VisualKey = NumericVisualKey | CheckVisualKey;
export type PresetAccent =
  | "sage" | "water" | "sand" | "clay" | "lilac" | "sun"
  | "rose" | "teal" | "indigo" | "olive" | "coral" | "slate";
/** Cor da paleta do app ou uma cor própria no formato `custom-rrggbb`. */
export type AccentKey = PresetAccent | `custom-${string}`;
export type Slot = "morning" | "afternoon" | "evening";
export const SLOTS: { key: Slot; label: string; emoji: string }[] = [
  { key: "morning", label: "Manhã", emoji: "🌅" },
  { key: "afternoon", label: "Tarde", emoji: "☀️" },
  { key: "evening", label: "Noite", emoji: "🌙" },
];
export type Tone = "gentle" | "stoic" | "direct" | "humor";
export type ThemePref = "system" | "light" | "dark";
export type Level = 0 | 1 | 2; // 0 = nada, 1 = mínimo, 2 = ideal

export type Mood = 1 | 2 | 3 | 4 | 5; // 1 = muito mal … 5 = muito bem
export type Energy = 1 | 2 | 3; // 1 = baixa, 3 = alta

/** Check-in do dia: um toque para humor e um para energia. */
export interface Checkin {
  date: string; // YYYY-MM-DD (fuso local)
  mood?: Mood;
  energy?: Energy;
  note?: string; // diário: uma anotação livre sobre o dia
}

export interface Habit {
  id: string;
  name: string;
  kind: HabitKind;
  accent: AccentKey;
  visual?: VisualKey; // ausente = padrão do tipo (copo, livro ou selo)
  unit: string; // "copos", "páginas"...
  minimum: number; // versão mínima (mini-hábito)
  target: number; // versão ideal
  minLabel?: string; // só para "check" com dois níveis
  idealLabel?: string;
  identity?: string; // "Sou alguém que lê todo dia."
  anchor?: string; // plano se-então: "depois do café"
  period?: Period; // frequência da meta: todo dia (padrão), X vezes por semana ou por mês
  periodGoal?: number; // quantas vezes por semana/mês (só quando period != "day")
  emoji?: string; // marca do hábito (aparece no cartão e nas listas)
  days?: number[]; // dias fixos da semana (0=dom..6=sáb); vale com period "week"
  reminder?: { time: string; days?: number[] }; // lembrete (HH:MM)
  after?: string; // empilhamento: id do hábito que vem antes ("depois de X, faço Y")
  slot?: Slot; // momento do dia (rotina); ausente = qualquer hora
  /** mini meta: cumprir pelo menos o mínimo em `days` dias a partir de `start` (sem prazo final) */
  challenge?: { days: number; start: string };
  essential: boolean; // aparece no "dia difícil"
  createdAt: string; // ISO
  order: number;
  archived?: boolean;
}

export interface Entry {
  id: string; // `${habitId}:${date}`
  habitId: string;
  date: string; // YYYY-MM-DD (fuso local)
  value: number;
}

import type { Levels } from "./ambient";

/** Pausa planejada: dias que não quebram a sequência nem entram nas médias. */
export interface Pause {
  id: string;
  start: string; // YYYY-MM-DD
  end: string | null; // null = até eu voltar
  reason?: string;
}

export interface Settings {
  theme: ThemePref;
  sound: boolean;
  tone: Tone;
  hardDayDate: string | null; // dia difícil vale só para a data guardada
  offerDismissedDate: string | null; // dia em que a oferta de "só o essencial" foi dispensada
  lastBackup?: string; // ISO do último backup baixado
  backupSnoozeUntil?: string; // YYYY-MM-DD: "depois" no cartão de backup
  installDismissed?: boolean; // convite para instalar o app
  retroSeenWeek: string | null; // segunda-feira da última retrospectiva aberta
  ambient: Levels; // volume de cada camada do som ambiente (0..1)
  pauses: Pause[];
  obstacleSeen: Record<string, string>; // chave (hábito ou sugestão) -> dia em que o aviso foi dispensado
  automaticity: Record<string, { date: string; score: number }[]>; // habitId -> respostas (1 a 5) ao pulso de automaticidade
  guidesRead: string[]; // guias da aba Aprender marcados como lidos
  seeded: boolean;
  profile?: Profile; // respostas do onboarding
  onboarded?: boolean;
  profileOfferDismissed?: boolean;
  planner?: import("./planner").Planner; // organizador da semana
}

export interface Profile {
  goal: string; // maior objetivo hoje
  future: string; // quem quer ser em 1 ano
  slot: "manha" | "tarde" | "noite" | "varia"; // quando o dia costuma ser mais livre
  hurdle?: string; // o que costuma atrapalhar
}

export const defaultSettings: Settings = {
  theme: "system",
  sound: true,
  tone: "gentle",
  hardDayDate: null,
  offerDismissedDate: null,
  retroSeenWeek: null,
  ambient: { rain: 0.5, wind: 0, waves: 0, piano: 0.45, fire: 0, river: 0, crickets: 0, bowl: 0, focus: 0, birds: 0, thunder: 0 },
  pauses: [],
  obstacleSeen: {},
  automaticity: {},
  guidesRead: [],
  seeded: false,
};

export const entryId = (habitId: string, date: string) => `${habitId}:${date}`;

/** Visual padrão de um hábito numérico (hábitos antigos não têm o campo). */
const CHECK_KEYS: VisualKey[] = ["stamp", "sunrise", "lamp", "shield", "pill", "sparkle"];

export function visualOf(h: Habit): VisualKey {
  if (h.kind === "check") return h.visual && CHECK_KEYS.includes(h.visual) ? h.visual : "stamp";
  if (h.visual && !CHECK_KEYS.includes(h.visual)) return h.visual;
  return h.kind === "counter" ? "glass" : "book";
}

/** Chave de visual de um hábito numérico (contar/acumular). */
export function numericVisualOf(h: Habit): NumericVisualKey {
  const v = visualOf(h);
  return (CHECK_KEYS.includes(v) ? (h.kind === "counter" ? "glass" : "book") : v) as NumericVisualKey;
}

/** Quantos "estágios" tem um hábito de marcar (1 = simples, 2 = mínimo + ideal). */
export function stagesOf(h: Habit): 1 | 2 {
  return h.kind === "check" && h.minimum < h.target ? 2 : 1;
}

export function levelOf(h: Habit, value: number): Level {
  if (value >= h.target) return 2;
  if (value >= h.minimum && value > 0) return 1;
  return 0;
}
