import type { ComponentType } from "react";
import type { Habit, NumericVisualKey } from "@/lib/types";
import type { SoundName } from "@/lib/sound";
import { unitSteps } from "@/lib/units";
import { Beads } from "./Beads";
import { Book } from "./Book";
import { Flame } from "./Flame";
import { Glass } from "./Glass";
import { Heart } from "./Heart";
import { Hourglass } from "./Hourglass";
import { Jar } from "./Jar";
import { Moon } from "./Moon";
import { Plant } from "./Plant";
import { Ring } from "./Ring";
import { Barbell } from "./Barbell";
import { Mountain } from "./Mountain";
import { Runner } from "./Runner";
import { Zen } from "./Zen";
import { Notebook } from "./Notebook";
import { Rocket } from "./Rocket";
import { Swimmer } from "./Swimmer";
import { Bike } from "./Bike";
import { Cup } from "./Cup";
import { Apple } from "./Apple";
import { Pot } from "./Pot";
import { Pushup } from "./Pushup";
import { Skate } from "./Skate";
import { Sun } from "./Sun";
import { Tree } from "./Tree";
import { Music } from "./Music";
import { Palette } from "./Palette";
import { Code } from "./Code";
import { Paw } from "./Paw";
import { Breath } from "./Breath";
import { Battery } from "./Battery";
import { House } from "./House";
import { Tooth } from "./Tooth";
import { Phone } from "./Phone";
import { Walker } from "./Walker";
import type { VisualProps } from "./types";

export interface VisualDef {
  name: string;
  /** o que ele representa, para o formulário */
  hint: string;
  Component: ComponentType<VisualProps>;
  /** usa rajadas de animação (os demais se animam sozinhos pelo valor) */
  bursts: boolean;
  add: SoundName;
  remove: SoundName;
}

export const VISUALS: Record<NumericVisualKey, VisualDef> = {
  glass: { name: "Copo", hint: "água, líquidos", Component: Glass, bursts: true, add: "plink", remove: "drain" },
  book: { name: "Livro", hint: "leitura, estudo", Component: Book, bursts: true, add: "page", remove: "pageBack" },
  ring: { name: "Anel", hint: "tempo, metas", Component: Ring, bursts: true, add: "tick", remove: "ebb" },
  beads: { name: "Contas", hint: "séries, tarefas", Component: Beads, bursts: false, add: "pop", remove: "ebb" },
  moon: { name: "Lua", hint: "sono, descanso", Component: Moon, bursts: true, add: "twinkle", remove: "ebb" },
  plant: { name: "Planta", hint: "crescer, praticar", Component: Plant, bursts: true, add: "grow", remove: "wilt" },
  steps: { name: "Pegadas", hint: "caminhar, correr", Component: Walker, bursts: true, add: "step", remove: "unstep" },
  jar: { name: "Pote", hint: "dinheiro, poupar", Component: Jar, bursts: true, add: "coin", remove: "coinOut" },
  flame: { name: "Chama", hint: "foco, intensidade", Component: Flame, bursts: true, add: "whoosh", remove: "snuff" },
  weights: { name: "Barra", hint: "treino, força", Component: Barbell, bursts: true, add: "clack", remove: "unclack" },
  hourglass: { name: "Ampulheta", hint: "tempo de foco", Component: Hourglass, bursts: true, add: "sand", remove: "sandBack" },
  heart: { name: "Coração", hint: "gratidão, afeto", Component: Heart, bursts: true, add: "beat", remove: "ebb" },
  track: { name: "Pista", hint: "corrida, ciclismo", Component: Runner, bursts: false, add: "step", remove: "unstep" },
  lotus: { name: "Lótus", hint: "meditar, respirar", Component: Zen, bursts: false, add: "twinkle", remove: "ebb" },
  runner: { name: "Corredor", hint: "corrida, caminhada, pedal", Component: Runner, bursts: true, add: "step", remove: "unstep" },
  mountain: { name: "Montanha", hint: "estudo, projetos", Component: Mountain, bursts: false, add: "grow", remove: "ebb" },
  zen: { name: "Zen", hint: "meditar, respirar, yoga", Component: Zen, bursts: true, add: "twinkle", remove: "ebb" },
  notebook: { name: "Caderno", hint: "estudar, escrever, anotar", Component: Notebook, bursts: true, add: "page", remove: "pageBack" },
  rocket: { name: "Foguete", hint: "metas ousadas, projetos", Component: Rocket, bursts: true, add: "whoosh", remove: "snuff" },
  swimmer: { name: "Nadador", hint: "natação, piscina", Component: Swimmer, bursts: true, add: "plink", remove: "drain" },
  bike: { name: "Bicicleta", hint: "pedalar, ciclismo", Component: Bike, bursts: true, add: "step", remove: "unstep" },
  cup: { name: "Xícara", hint: "café, chá, infusões", Component: Cup, bursts: true, add: "plink", remove: "drain" },
  apple: { name: "Maçã", hint: "frutas, alimentação", Component: Apple, bursts: true, add: "pop", remove: "ebb" },
  sun: { name: "Sol", hint: "sol, ar livre, manhã", Component: Sun, bursts: true, add: "twinkle", remove: "ebb" },
  music: { name: "Música", hint: "instrumento, cantar", Component: Music, bursts: true, add: "twinkle", remove: "ebb" },
  palette: { name: "Pintura", hint: "arte, desenho", Component: Palette, bursts: true, add: "page", remove: "pageBack" },
  code: { name: "Código", hint: "programar, projetos", Component: Code, bursts: true, add: "tick", remove: "ebb" },
  paw: { name: "Patinha", hint: "pets, passeio", Component: Paw, bursts: true, add: "pop", remove: "ebb" },
  breath: { name: "Respiração", hint: "respirar, calma", Component: Breath, bursts: true, add: "twinkle", remove: "ebb" },
  battery: { name: "Bateria", hint: "energia, recarga", Component: Battery, bursts: true, add: "tick", remove: "ebb" },
  house: { name: "Casa", hint: "organizar, limpar", Component: House, bursts: true, add: "pop", remove: "ebb" },
  tooth: { name: "Dente", hint: "higiene, escovar", Component: Tooth, bursts: true, add: "twinkle", remove: "ebb" },
  phone: { name: "Celular", hint: "menos telas", Component: Phone, bursts: true, add: "pop", remove: "ebb" },
  pushup: { name: "Flexão", hint: "flexões, prancha, calistenia", Component: Pushup, bursts: true, add: "pop", remove: "ebb" },
  pot: { name: "Panela", hint: "cozinhar, refeições, receitas", Component: Pot, bursts: true, add: "pop", remove: "ebb" },
  tree: { name: "Árvore", hint: "crescer, paciência, raízes", Component: Tree, bursts: true, add: "pop", remove: "ebb" },
  skate: { name: "Skate", hint: "skate, patins, manobras", Component: Skate, bursts: true, add: "step", remove: "unstep" },
  walker: { name: "Caminhante", hint: "caminhar, trilha, passos", Component: Walker, bursts: true, add: "step", remove: "unstep" },
};

export const VISUAL_ORDER: NumericVisualKey[] = [
  "glass",
  "book",
  "ring",
  "beads",
  "moon",
  "plant",
  "jar",
  "flame",
  "weights",
  "hourglass",
  "heart",
  "mountain",
  "runner",
  "zen",
  "notebook",
  "rocket",
  "swimmer",
  "bike",
  "cup",
  "apple",
  "sun",
  "tree",
  "skate",
  "pushup",
  "pot",
  "music",
  "palette",
  "code",
  "paw",
  "breath",
  "battery",
  "house",
  "tooth",
  "phone",
  "walker",
];

/** Passos rápidos de "+" adequados ao tamanho da meta (copos: 1; páginas: 1/5/10; minutos: 5/10/15). */
export function stepsOf(h: Habit): number[] {
  if (h.kind === "counter") return [1];
  const byUnit = unitSteps(h.unit);
  if (byUnit) return byUnit;
  const t = h.target;
  if (t <= 10) return [1, 2];
  if (t <= 30) return [1, 5, 10];
  if (t <= 120) return [5, 10, 15];
  return [10, 25, 50];
}

/** Hábito fictício, só para as pré-visualizações do seletor de visual. */
export function previewHabit(accent: Habit["accent"], kind: Habit["kind"] = "progress"): Habit {
  return {
    id: `preview-${kind}`,
    name: "",
    kind,
    accent,
    unit: "",
    minimum: kind === "check" ? 1 : 3,
    target: kind === "check" ? 2 : 10,
    essential: false,
    createdAt: "",
    order: 0,
  };
}
