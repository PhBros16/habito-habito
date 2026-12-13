"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Panela no fogo: o caldo sobe com a meta, borbulha e solta vapor; cada toque joga um ingrediente. */
export function Pot({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const level = 74 - (10 + f * 26); // y da superfície do caldo
  return (
    <Scene color={color} bg={0.12}>
      <rect x="0" y="76" width="96" height="8" fill={color} opacity="0.3" />
      {/* vapor */}
      {[38, 48, 58].map((x, i) => (
        <motion.path
          key={x}
          d={`M${x} 30 q-4 -6 0 -11 q4 -5 0 -10`}
          stroke="var(--ink)"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          animate={{ y: [0, -5, -9], opacity: [0, 0.35, 0] }}
          transition={loop(2.6, i * 0.7, "easeInOut")}
        />
      ))}
      {/* chamas */}
      {[40, 48, 56].map((x, i) => (
        <motion.path key={x} d={`M${x} 77 q-3 -4 0 -8 q1 3 3 4 q2 2 -3 4 Z`} fill="var(--ink)" opacity="0.5" animate={{ scaleY: [1, 1.25, 1] }} transition={loop(0.7, i * 0.2)} style={{ transformOrigin: `${x}px 77px` }} />
      ))}
      {/* panela */}
      <path d="M26 40 H70 V64 Q70 75 59 75 H37 Q26 75 26 64 Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" />
      <clipPath id="pot-in"><path d="M28 40 H68 V64 Q68 73 59 73 H37 Q28 73 28 64 Z" /></clipPath>
      <g clipPath="url(#pot-in)">
        <motion.rect initial={false} animate={{ y: level }} transition={SPR} x="20" width="60" height="50" fill={color} opacity="0.62" />
        {[34, 46, 58].map((x, i) => (
          <motion.circle key={x} cx={x} cy="70" r="1.6" fill="var(--bg)" opacity="0.7" animate={{ cy: [72, level + 2], opacity: [0, 0.8, 0] }} transition={loop(1.5, i * 0.5, "easeInOut")} />
        ))}
      </g>
      <rect x="23" y="37.5" width="50" height="5" rx="2.5" fill="var(--ink)" />
      <path d="M26 46 h-7 q-4 0 -4 -4" stroke="var(--ink)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M70 46 h7 q4 0 4 -4" stroke="var(--ink)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 36]} spread={22} height={22} count={4} />
    </Scene>
  );
}
