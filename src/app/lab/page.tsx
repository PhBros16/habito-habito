"use client";

import { useState } from "react";
import { VISUALS, VISUAL_ORDER, previewHabit } from "@/components/habits/visuals";
import type { Burst } from "@/components/habits/visuals/types";
import { GUIDES } from "@/lib/guides-data";
import { GuideArt } from "@/components/GuideArt";
import type { PresetAccent } from "@/lib/types";

const ACCENTS: PresetAccent[] = ["sage", "water", "sand", "clay", "lilac", "sun"];

/** Galeria de desenvolvimento dos visuais: todos, com controle de progresso e toque de teste. */
export default function Lab() {
  const [frac, setFrac] = useState(0.4);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [seq, setSeq] = useState(0);
  const fire = () => {
    const id = seq + 1;
    setSeq(id);
    setBursts((b) => [...b, { id, r: Array.from({ length: 6 }, () => Math.random()), delay: 0, dir: 1 }]);
  };
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <label>
          Progresso {Math.round(frac * 100)}%{" "}
          <input type="range" min={0} max={1} step={0.05} value={frac} onChange={(e) => setFrac(+e.target.value)} />
        </label>
        <button type="button" onClick={fire} className="rounded-full border border-line px-4 py-2">
          Tocar +
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {VISUAL_ORDER.map((k, i) => {
          const V = VISUALS[k];
          const habit = previewHabit(ACCENTS[i % ACCENTS.length]);
          return (
            <div key={k} data-visual={k} className="card flex flex-col items-center gap-2 p-4">
              <V.Component habit={habit} value={Math.round(frac * 10)} frac={frac} bursts={bursts} onBurstDone={(id) => setBursts((b) => b.filter((x) => x.id !== id))} />
              <span className="text-xs text-muted">{V.name}</span>
            </div>
          );
        })}
      </div>
      <h2 className="mb-3 mt-8 text-sm text-muted">Gravuras do Aprender</h2>
      <div className="grid grid-cols-2 gap-3">
        {GUIDES.map((g) => (
          <div key={g.id} data-guide={g.id} className="card flex flex-col gap-2 p-3">
            <GuideArt id={g.id} category={g.category} height={90} />
            <span className="text-xs text-muted">{g.title}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
