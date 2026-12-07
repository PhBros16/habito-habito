"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const W = [30, 22, 38, 16, 34, 26];

/** Janela de editor: cada avanço digita mais uma linha; o cursor pisca no fim. */
export function Code({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac) * W.length;
  const k = Math.min(W.length - 1, Math.floor(f));
  const cx = 28 + (f >= W.length ? 1 : f - k) * W[k] + (k % 2 ? 8 : 0);
  return (
    <Scene color={color}>
      <rect x="12" y="16" width="72" height="62" rx="6" fill="var(--ink)" opacity="0.9" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={20 + i * 6} cy="23" r="1.7" fill={i === 0 ? color : "var(--bg)"} opacity={i === 0 ? 1 : 0.35} />
      ))}
      {W.map((w, i) => (
        <g key={i}>
          <text x="18" y={37 + i * 7.4} fontSize="6" fill={color} opacity={f > i ? 0.9 : 0.25} fontFamily="monospace">›</text>
          <motion.rect x={i % 2 ? 36 : 28} y={34.4 + i * 7.4} height="3" rx="1.5" fill={i % 3 === 0 ? color : "var(--bg)"} opacity={i % 3 === 0 ? 0.95 : 0.7} initial={false} animate={{ width: w * clamp01(f - i) }} transition={{ duration: 0.6, ease: "easeOut" }} />
        </g>
      ))}
      <motion.rect x={cx + 1} y={33.4 + k * 7.4} width="2" height="5" fill="var(--bg)" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 1], ease: "linear" }} />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[cx, 34 + k * 7.4]} spread={20} height={20} count={3} size={0.8} />
    </Scene>
  );
}
