"use client";

import { useState } from "react";
import { speakEnso, type SpeakResult } from "@/lib/speak";

/** Botão "ouvir o nome": mostra o estado e avisa quando o aparelho não conseguiu tocar. */
export function SpeakEnsoButton({ lang, label, className }: { lang: "pt" | "ja"; label: string; className: string }) {
  const [state, setState] = useState<"idle" | "playing" | SpeakResult>("idle");
  const play = async () => {
    setState("playing");
    const r = await speakEnso(lang);
    setState(r);
    if (r !== "none") setTimeout(() => setState("idle"), 1500);
  };
  return (
    <span className="flex flex-col items-center gap-1">
      <button type="button" onClick={play} className={className} aria-describedby={state === "none" ? "speak-note" : undefined}>
        <span aria-hidden>🔊</span> {state === "playing" ? "Tocando…" : label}
      </button>
      {state === "none" && (
        <span id="speak-note" role="status" className="max-w-[16rem] text-center text-[12px] text-muted">
          Este aparelho não conseguiu tocar o som. Verifique o volume e o modo silencioso. Lê-se “{lang === "pt" ? "ên-sô" : "en-sô"}”.
        </span>
      )}
    </span>
  );
}
