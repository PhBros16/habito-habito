"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Bateria que carrega em blocos; o raio pulsa quando está cheia. */
export function Battery({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const n = Math.round(f * 5);
  return (
    <Scene color={color}>
      <rect x="22" y="30" width="48" height="32" rx="7" fill="var(--bg)" stroke="var(--ink)" strokeWidth="2.4" />
      <rect x="72" y="40" width="5" height="12" rx="2" fill="var(--ink)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.rect key={i} x={26 + i * 8.4} y="34" width="6.4" height="24" rx="2" fill={color} initial={false} animate={{ opacity: i < n ? 1 : 0.1, scaleY: i < n ? 1 : 0.7 }} transition={{ type: "spring", stiffness: 200, damping: 16 }} style={{ transformOrigin: `${29 + i * 8.4}px 58px` }} />
      ))}
      <motion.path d="M50 18 L42 30 H48 L45 40 L56 26 H50 Z" fill="var(--ink)" transform="translate(30 -4)" animate={{ opacity: f >= 1 ? [0.4, 1, 0.4] : 0.25 }} transition={loop(1.4)} />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[26 + n * 8.4, 34]} spread={10} height={22} count={3} />
    </Scene>
  );
}
