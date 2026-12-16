"use client";

import { ENSO_CLIP } from "./enso-audio";
import { preferredVoice } from "./narrate";

export type SpeakResult = "voice" | "clip" | "none";

let clip: HTMLAudioElement | null = null;

/** Toca a gravação embutida. Áudio HTML não é mudado pela chave de silencioso do iPhone. */
async function playClip(lang: "pt" | "ja"): Promise<boolean> {
  try {
    clip?.pause();
    clip = new Audio(ENSO_CLIP[lang]);
    clip.volume = 1;
    await clip.play();
    return true;
  } catch {
    return false;
  }
}

/** Tenta falar com a voz do aparelho; confirma que começou mesmo (onstart). */
function speakWithVoice(lang: "pt" | "ja"): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve(false);
    try {
      const synth = window.speechSynthesis;
      const code = lang === "pt" ? "pt-BR" : "ja-JP";
      const voice = lang === "pt" ? preferredVoice() : synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("ja"));
      // Sem voz do idioma: melhor a gravação do que uma voz errada lendo o nome.
      if (!voice) return resolve(false);
      const go = () => {
        const u = new SpeechSynthesisUtterance(lang === "pt" ? "Ên-sô" : "えんそう");
        u.lang = code;
        u.voice = voice;
        u.rate = 0.7;
        let done = false;
        const finish = (ok: boolean) => {
          if (done) return;
          done = true;
          resolve(ok);
        };
        u.onstart = () => finish(true);
        u.onerror = () => finish(false);
        setTimeout(() => {
          if (!done) {
            synth.cancel();
            finish(false);
          }
        }, 1200);
        synth.speak(u);
      };
      // cancel() colado em speak() faz o Chrome engolir a fala: espera um instante.
      if (synth.speaking || synth.pending) {
        synth.cancel();
        setTimeout(go, 90);
      } else go();
    } catch {
      resolve(false);
    }
  });
}

/**
 * Fala o nome do app com a melhor voz pt-BR do aparelho (a mesma do "Ouvir o guia").
 * Só se ela não começar a falar é que toca a gravação de reserva.
 */
export async function speakEnso(lang: "pt" | "ja" = "pt"): Promise<SpeakResult> {
  if (await speakWithVoice(lang)) return "voice";
  return (await playClip(lang)) ? "clip" : "none";
}
