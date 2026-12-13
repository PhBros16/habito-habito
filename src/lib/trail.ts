import { GUIDES } from "./guides-data";
import type { Guide } from "./guides";

export interface TrailStage {
  id: string;
  title: string;
  /** Por que esta etapa vem agora. */
  why: string;
  guides: string[];
}

/**
 * A trilha ideal: do corpo (que sustenta tudo) até a visão de longo prazo.
 * Cada etapa prepara a seguinte; os guias de dentro de uma etapa seguem a ordem sugerida de leitura.
 */
export const TRAIL: TrailStage[] = [
  { id: "base", title: "1 · A base do corpo", why: "Sem sono e movimento, o resto rende menos.", guides: ["sono", "luz-e-movimento"] },
  {
    id: "aprender",
    title: "2 · Como o cérebro aprende",
    why: "Entender memória e plasticidade muda como você estuda e pratica.",
    guides: ["neuroplasticidade", "neurociencia-do-aprendizado", "o-que-e-memoria", "melhorar-a-memoria", "aprender-fazendo", "cerebro-preve-o-mundo", "gostar-de-estudar"],
  },
  {
    id: "foco",
    title: "3 · Atenção e foco",
    why: "Atenção é o recurso escasso. Aprenda a protegê-la.",
    guides: ["foco-e-trocas", "ambiente", "procrastinacao", "redes-sociais", "meditacao"],
  },
  {
    id: "habitos",
    title: "4 · Hábitos e motivação",
    why: "Com corpo e foco em dia, os hábitos têm onde se apoiar.",
    guides: ["habitos-na-pratica", "piloto-automatico", "dopamina", "recompensar-processo", "impulsos", "excelencia-e-trivial"],
  },
  {
    id: "emocoes",
    title: "5 · Emoções e decisões",
    why: "Dias difíceis vão vir. Saber lidar com eles sustenta a consistência.",
    guides: ["emocoes-e-amigdala", "lentes-e-reavaliacao", "autodistanciamento", "gratidao", "decidir-e-desistir", "pensar-melhor", "marshmallow"],
  },
  { id: "longo", title: "6 · Quem você está virando", why: "Identidade e visão de longo prazo dão sentido ao esforço diário.", guides: ["genes-e-hab", "voce-daqui-a-dez-anos"] },
];

/** Todos os guias na ordem da trilha. Guias que ficarem fora de qualquer etapa vão para o fim. */
export function trailGuides(): Guide[] {
  const byId = new Map(GUIDES.map((g) => [g.id, g]));
  const ordered = TRAIL.flatMap((s) => s.guides.map((id) => byId.get(id)).filter((g): g is Guide => !!g));
  const seen = new Set(ordered.map((g) => g.id));
  return [...ordered, ...GUIDES.filter((g) => !seen.has(g.id))];
}

export interface StageProgress {
  stage: TrailStage;
  guides: Guide[];
  done: number;
  complete: boolean;
}

export function trailProgress(read: readonly string[]): { stages: StageProgress[]; current: number; next: Guide | null } {
  const byId = new Map(GUIDES.map((g) => [g.id, g]));
  const inTrail = new Set(TRAIL.flatMap((s) => s.guides));
  const orphans = GUIDES.filter((g) => !inTrail.has(g.id)).map((g) => g.id);
  // guia que ainda não entrou numa etapa não some: vai para "Mais leituras"
  const all = orphans.length ? [...TRAIL, { id: "mais", title: `${TRAIL.length + 1} · Mais leituras`, why: "Guias extras para aprofundar quando quiser.", guides: orphans }] : TRAIL;
  const stages = all.map((stage) => {
    const guides = stage.guides.map((id) => byId.get(id)).filter((g): g is Guide => !!g);
    const done = guides.filter((g) => read.includes(g.id)).length;
    return { stage, guides, done, complete: done === guides.length };
  });
  const current = stages.findIndex((s) => !s.complete);
  const next = current >= 0 ? (stages[current].guides.find((g) => !read.includes(g.id)) ?? null) : null;
  return { stages, current, next };
}
