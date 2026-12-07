"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const LINES = 6;

/** Caderno: cada avanço escreve mais uma linha, e o lápis anda pelo papel. */
export function Notebook({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac) * LINES;
  const k = Math.min(LINES - 1, Math.floor(f));
  const px = 22 + (f >= LINES ? 1 : f - k) * (k === 0 ? 30 : 46);
  const py = 29 + k * 8;
  return (
    <Scene color={color}>
      <rect x="15" y="14" width="66" height="66" rx="5" fill="var(--bg)" stroke={INK(14)} />
      <line x1="21" y1="14" x2="21" y2="80" stroke={color} strokeWidth="1" opacity="0.6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <line x1="24" y1={32 + i * 8} x2="74" y2={32 + i * 8} stroke={INK(7)} strokeWidth="1" />
          <motion.path
            d={`M25 ${30 + i * 8} q3 -3 6 0 t6 0 t6 0 t6 0 t6 0 ${i === 0 ? "" : "t6 0 t6 0"}`}
            fill="none"
            stroke={i === 0 ? color : INK(60)}
            strokeWidth={i === 0 ? 2 : 1.4}
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: clamp01(f - i), opacity: f - i > 0 ? 1 : 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        </g>
      ))}
      <path d="M70 14 v14 l4 -3 l4 3 v-14" fill={color} opacity="0.85" />
      <motion.g initial={false} animate={{ x: px, y: py }} transition={SPR}>
        <motion.g animate={{ rotate: [0, -3, 2, 0], y: [0, -0.8, 0] }} transition={loop(0.5)} style={{ transformOrigin: "0px 0px" }}>
          <g transform="rotate(42)">
            <path d="M-2 0 L2 0 L0 5 Z" fill="var(--ink)" opacity="0.8" />
            <rect x="-2" y="-18" width="4" height="18" fill={color} />
            <rect x="-2" y="-21" width="4" height="3.5" rx="1" fill="var(--ink)" opacity="0.5" />
          </g>
        </motion.g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[px + 2, py]} spread={22} height={24} count={3} />
    </Scene>
  );
}
