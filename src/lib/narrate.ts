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

export interface ScriptChunk {
  text: string;
  /** Bloco da tela de onde o trecho vem (data-narr), para destacar enquanto fala. */
  block: string | null;
}

/** O roteiro falado do guia, na mesma ordem em que ele é lido na tela, com o bloco de origem de cada trecho. */
export function guideScriptBlocks(g: Guide): ScriptChunk[] {
  const parts: { t: string; b: string | null }[] = [{ t: `${stop(g.title)} ${stop(g.tldr)}`, b: "tldr" }];
  parts.push({ t: "O que a ciência mostra.", b: "sci-0" });
  g.science.forEach((p, i) => parts.push({ t: typeof p === "string" ? p : `${stop(p.heading)} ${p.text}`, b: `sci-${i}` }));
  if (g.deep?.length) {
    parts.push({ t: "Aprofundando.", b: "deep-0" });
    g.deep.forEach((d, i) =>
      parts.push({ t: `${stop(d.heading)} ${d.text.join(" ")}${d.example ? ` Na prática: ${d.example}` : ""}`, b: `deep-${i}` }),
    );
  }
  if (g.myth) parts.push({ t: `Uma crença comum: ${stop(g.myth.claim)} O que se sabe de fato: ${g.myth.truth}`, b: "myth" });
  parts.push({ t: "Como aplicar.", b: "step-0" });
  g.steps.forEach((s, i) => parts.push({ t: `Passo ${i + 1}. ${stop(s.title)} ${s.text}`, b: `step-${i}` }));
  if (g.limits.length) {
    parts.push({ t: "Cuidados e limites.", b: "limit-0" });
    g.limits.forEach((l, i) => parts.push({ t: l, b: `limit-${i}` }));
  }
  parts.push({ t: "Fim do guia. Para fixar, escolha um passo e teste por uma semana.", b: null });
  return parts.flatMap((p) => chunkText(p.t).map((text) => ({ text, block: p.b })));
}

export function guideScript(g: Guide): string[] {
  return guideScriptBlocks(g).map((c) => c.text);
}

export const NARRATION_RATES = [1, 1.15, 1.3, 0.9] as const;

export function narrationSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function narrationMinutes(chunks: string[], rate: number): number {
  const words = chunks.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / (155 * rate)));
}

/* ---------- vozes ---------- */
const VOICE_KEY = "enso.voice";
let ptVoices: SpeechSynthesisVoice[] = [];
const EMPTY: SpeechSynthesisVoice[] = [];

/** Só português do Brasil: "pt-BR" ou "pt_BR". */
const isPtBr = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase() === "pt-br";

/** Nome para mostrar: sem idioma, sem "(Aprimorada)", sem prefixos de fabricante. */
export function voiceLabel(v: SpeechSynthesisVoice): string {
  return (
    v.name
      .replace(/^(Microsoft|Google)\s+/i, "")
      .replace(/\s+Online\s*\(Natural\).*$/i, "")
      .replace(/\s*[-–].*$/, "")
      .replace(/\s*\(.*?\)\s*/g, " ")
      .replace(/\s+(portugu[eê]s|brazil|brasil).*$/i, "")
      .replace(/\s+/g, " ")
      .trim() || v.name
  );
}

/** 0 = compacta/básica · 1 = boa · 2 = aprimorada · 3 = premium/neural. */
export function voiceQuality(v: SpeechSynthesisVoice): number {
  const id = `${v.voiceURI} ${v.name}`.toLowerCase();
  if (/premium|neural|natural|online/.test(id)) return 3;
  if (/enhanced|aprimorad|siri/.test(id)) return 2;
  if (/google/.test(id)) return 1;
  return 0;
}

function refreshVoices() {
  if (!narrationSupported()) return;
  const all = window.speechSynthesis.getVoices().filter(isPtBr);
  // vozes com o mesmo nome (compacta/aprimorada/premium): fica só a melhor
  const byName = new Map<string, SpeechSynthesisVoice>();
  for (const v of all) {
    const k = voiceLabel(v).toLowerCase();
    const cur = byName.get(k);
    if (!cur || voiceQuality(v) > voiceQuality(cur)) byName.set(k, v);
  }
  const next = [...byName.values()].sort((a, b) => voiceQuality(b) - voiceQuality(a) || voiceLabel(a).localeCompare(voiceLabel(b)));
  if (next.length !== ptVoices.length || next.some((v, i) => v.voiceURI !== ptVoices[i]?.voiceURI)) ptVoices = next;
}

export function subscribeVoices(cb: () => void) {
  if (!narrationSupported()) return () => {};
  const s = window.speechSynthesis;
  const on = () => {
    refreshVoices();
    cb();
  };
  refreshVoices();
  s.addEventListener?.("voiceschanged", on);
  return () => s.removeEventListener?.("voiceschanged", on);
}
export const getPtVoices = () => ptVoices;
export const getNoVoices = () => EMPTY;

/** A voz a usar: a escolhida (mesmo nome, melhor variante) ou a melhor disponível. */
export function preferredVoice(): SpeechSynthesisVoice | undefined {
  refreshVoices();
  const pick = savedVoice();
  const raw = narrationSupported() ? window.speechSynthesis.getVoices().find((x) => pick && x.voiceURI === pick) : undefined;
  return (raw && ptVoices.find((v) => voiceLabel(v) === voiceLabel(raw))) || ptVoices[0];
}

export function savedVoice(): string {
  try {
    return localStorage.getItem(VOICE_KEY) ?? "";
  } catch {
    return "";
  }
}
export function saveVoice(uri: string) {
  try {
    localStorage.setItem(VOICE_KEY, uri);
  } catch {
    /* ok */
  }
}

/* ---------- tela bloqueada / segundo plano ---------- */
// Áudio mudo em laço: mantém a página "tocando mídia" e habilita os controles da tela de bloqueio.
let keep: HTMLAudioElement | null = null;
function silentWav(): string {
  const n = 8000; // 1 s a 8 kHz
  const b = new Uint8Array(44 + n);
  const dv = new DataView(b.buffer);
  const w = (o: number, t: string) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); dv.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
  w(36, "data"); dv.setUint32(40, n, true); b.fill(128, 44);
  let bin = "";
  b.forEach((x) => (bin += String.fromCharCode(x)));
  return "data:audio/wav;base64," + btoa(bin);
}
function keepAlive(on: boolean) {
  try {
    if (on) {
      keep ??= Object.assign(new Audio(silentWav()), { loop: true, volume: 0.01 });
      void keep.play().catch(() => {});
    } else keep?.pause();
  } catch {
    /* ok */
  }
}
function mediaSession(title: string | null, h?: { play: () => void; pause: () => void; stop: () => void }) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  try {
    const ms = navigator.mediaSession;
    if (title === null || !h) {
      ms.metadata = null;
      ms.playbackState = "none";
      (["play", "pause", "stop"] as const).forEach((a) => ms.setActionHandler(a, null));
      return;
    }
    ms.metadata = new MediaMetadata({ title, artist: "Enso · Aprender", album: "Guias" });
    ms.setActionHandler("play", h.play);
    ms.setActionHandler("pause", h.pause);
    ms.setActionHandler("stop", h.stop);
  } catch {
    /* ok */
  }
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
  setVoice: (uri: string) => void;
}

/**
 * Narração com a voz do aparelho. A pausa guarda o trecho atual e recomeça dele (pause() nativo é pouco confiável no Android).
 * Para sozinha quando o componente sai da tela.
 */
export function useNarration(chunks: string[], key: string, title = "Guia"): Narration {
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
        const v = preferredVoice();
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

  const ctl = useRef({ play: () => {}, pause: () => {}, stop: () => {} });
  useEffect(() => {
    if (status === "playing") {
      keepAlive(true);
      mediaSession(title, ctl.current);
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
    } else {
      keepAlive(false);
      if (status === "paused") {
        if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
      } else mediaSession(null);
    }
  }, [status, title]);

  // trocar de guia ou sair da tela: para tudo
  useEffect(() => {
    idx.current = 0;
    return () => {
      cancel();
      setStatus("idle");
      setIndex(0);
    };
  }, [key, cancel]);

  const api = {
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
    setVoice: (uri: string) => {
      saveVoice(uri);
      if (status === "playing") speakFrom(idx.current);
    },
  };
  useEffect(() => {
    ctl.current = { play: api.play, pause: api.pause, stop: api.stop };
  });
  return api;
}