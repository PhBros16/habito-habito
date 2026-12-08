"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const NOTES = [0, 3, 1, 4, 2, 5, 3, 6];
const NOTE_D = "M-2.6 2 a2.6 1.9 -20 1 0 5.2 0 a2.6 1.9 -20 1 0 -5.2 0 M1.8 1.4 V-7 H3 V1.4 Z";

/** Pauta que ganha uma nota a cada avanço; a última nota pulsa no ritmo. */
export function Music({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const n = Math.round(clamp01(frac) * NOTES.length);
  return (
    <Scene color={color}>
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="12" y1={36 + i * 6} x2="86" y2={36 + i * 6} stroke={INK(28)} strokeWidth="1" />
      ))}
      <line x1="12" y1="36" x2="12" y2="60" stroke={INK(50)} strokeWidth="1.6" />
      <line x1="86" y1="36" x2="86" y2="60" stroke={INK(50)} strokeWidth="2.4" />
      {NOTES.map((p, i) => {
        const on = i < n;
        const last = i === n - 1;
        return (
          <motion.g key={i} initial={false} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} style={{ transformOrigin: `${22 + i * 8.4}px ${64 - p * 3}px` }}>
            <motion.g animate={last ? { y: [0, -3, 0] } : { y: 0 }} transition={last ? loop(0.8) : undefined}>
              <path d={NOTE_D} fill={i % 3 === 0 ? color : "var(--ink)"} transform={`translate(${22 + i * 8.4} ${64 - p * 3}) scale(1.35)`} />
            </motion.g>
          </motion.g>
        );
      })}
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[22 + Math.max(0, n - 1) * 8.4, 50]} spread={12} height={30} count={3} d={NOTE_D} size={1.2} />
    </Scene>
  );
}
