"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Guide } from "./guides";

/** Quebra um texto em trechos de até ~`max` caracteres, sempre no fim de uma frase (falas longas travam em vários navegadores). */
export function chunkText(text: string, max = 220): string[] {
  const sentences = text.replace(/\s+/g, " ").trim().match(/[^.!?;:]+[.!?;:]?(?:\s|$)|.+$/g) ?? [];
  const out: string[] = [];
  let cur = "";
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if (cur && (cur + " " + s).length > max) {
      out.push(cur);
      cur = s;
    } else cur = cur ? cur + " " + s : s;
  }
  if (cur) out.push(cur);
  return out;
}

const stop = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : t.trim() + ".");

/** O roteiro falado do guia, na mesma ordem em que ele é lido na tela. */
export function guideScript(g: Guide): string[] {
  const parts: string[] = [`${stop(g.title)} ${stop(g.tldr)}`, "O que a ciência mostra."];
  for (const p of g.science) parts.push(typeof p === "string" ? p : `${stop(p.heading)} ${p.text}`);
  if (g.deep?.length) {
    parts.push("Aprofundando.");
    for (const d of g.deep) parts.push(`${stop(d.heading)} ${d.text.join(" ")}`);
  }
  if (g.myth) parts.push(`Uma crença comum: ${stop(g.myth.claim)} O que se sabe de fato: ${g.myth.truth}`);
  parts.push("Como aplicar.");
  g.steps.forEach((s, i) => parts.push(`Passo ${i + 1}. ${stop(s.title)} ${s.text}`));
  if (g.limits.length) {
    parts.push("Cuidados e limites.");
    g.limits.forEach((l) => parts.push(l));
  }
  parts.push("Fim do guia. Para fixar, escolha um passo e teste por uma semana.");
  return parts.flatMap((p) => chunkText(p));
}

export const NARRATION_RATES = [1, 1.15, 1.3, 0.9] as const;

export function narrationSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function narrationMinutes(chunks: string[], rate: number): number {
  const words = chunks.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / (155 * rate)));
}

export interface Narration {
  status: "idle" | "playing" | "paused";
  index: number;
  rate: number;
  total: number;
  play: () => void;
  pause: () => void;
  stop: () => void;
  cycleRate: () => void;
}

/**
 * Narração com a voz do aparelho. A pausa guarda o trecho atual e recomeça dele (pause() nativo é pouco confiável no Android).
 * Para sozinha quando o componente sai da tela.
 */
export function useNarration(chunks: string[], key: string): Narration {
  const [status, setStatus] = useState<Narration["status"]>("idle");
  const [index, setIndex] = useState(0);
  const [rateIdx, setRateIdx] = useState(0);
  const run = useRef(0); // invalida falas antigas
  const idx = useRef(0);
  const rate = NARRATION_RATES[rateIdx];
  const rateRef = useRef<number>(rate);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  const cancel = useCallback(() => {
    run.current++;
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ok */
    }
  }, []);

  const speakFrom = useCallback(
    (from: number) => {
      if (!narrationSupported()) return;
      cancel();
      const my = run.current;
      const synth = window.speechSynthesis;
      const next = (i: number) => {
        if (my !== run.current) return;
        if (i >= chunks.length) {
          idx.current = 0;
          setIndex(0);
          setStatus("idle");
          return;
        }
        idx.current = i;
        setIndex(i);
        const u = new SpeechSynthesisUtterance(chunks[i]);
        u.lang = "pt-BR";
        u.rate = rateRef.current;
        const voices = synth.getVoices();
        const v = voices.find((x) => x.lang.toLowerCase() === "pt-br") ?? voices.find((x) => x.lang.toLowerCase().startsWith("pt"));
        if (v) u.voice = v;
        u.onend = () => next(i + 1);
        u.onerror = () => {
          if (my === run.current) setStatus("paused");
        };
        synth.speak(u);
      };
      setStatus("playing");
      next(from);
    },
    [chunks, cancel],
  );

  // trocar de guia ou sair da tela: para tudo
  useEffect(() => {
    idx.current = 0;
    return () => {
      cancel();
      setStatus("idle");
      setIndex(0);
    };
  }, [key, cancel]);

  return {
    status,
    index,
    rate,
    total: chunks.length,
    play: () => speakFrom(status === "paused" ? idx.current : 0),
    pause: () => {
      cancel();
      setStatus("paused");
    },
    stop: () => {
      cancel();
      idx.current = 0;
      setIndex(0);
      setStatus("idle");
    },
    cycleRate: () => {
      const n = (rateIdx + 1) % NARRATION_RATES.length;
      setRateIdx(n);
      rateRef.current = NARRATION_RATES[n];
      if (status === "playing") speakFrom(idx.current);
    },
  };
}
