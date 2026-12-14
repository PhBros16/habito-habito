import type { Guide } from "./guides";

export type Question =
  | { kind: "vf"; prompt: string; answer: boolean; explain: string }
  | { kind: "pick"; prompt: string; options: string[]; answer: number; explain: string };

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Perguntas de fixação, tiradas do próprio guia (sem inventar conteúdo):
 * 1) "verdadeiro ou falso" com a crença popular (que o guia desmente);
 * 2) "qual passo é deste guia?", com passos de outros guias como distratores.
 * Determinístico: o mesmo guia sempre gera as mesmas perguntas.
 */
export function quizFor(g: Guide, all: Guide[]): Question[] {
  const qs: Question[] = [];
  if (g.myth) {
    qs.push({
      kind: "vf",
      prompt: `Verdadeiro ou falso? ${g.myth.claim}`,
      answer: false,
      explain: g.myth.truth,
    });
  }
  if (g.steps.length) {
    const own = g.steps[hash(g.id) % g.steps.length];
    const others = all
      .filter((o) => o.id !== g.id)
      .flatMap((o) => o.steps.map((s) => s.title))
      .filter((t) => !g.steps.some((s) => s.title === t));
    const d: string[] = [];
    for (let i = 0; d.length < 2 && i < others.length * 3; i++) {
      const t = others[(hash(g.id + i) + i * 7) % others.length];
      if (!d.includes(t)) d.push(t);
    }
    if (d.length === 2) {
      const pos = hash(g.id + "p") % 3;
      const options = [...d];
      options.splice(pos, 0, own.title);
      qs.push({ kind: "pick", prompt: "Qual destes passos faz parte deste guia?", options, answer: pos, explain: own.text });
    }
  }
  return qs;
}
