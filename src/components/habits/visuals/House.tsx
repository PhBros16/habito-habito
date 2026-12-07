"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Casa que acende janela por janela: organização, limpeza, tarefas domésticas. */
export function House({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const n = Math.round(clamp01(frac) * 4);
  const win: [number, number][] = [[30, 44], [52, 44], [30, 60], [52, 60]];
  return (
    <Scene color={color}>
      <path d="M0 76 H96 V84 H0 Z" fill={color} opacity="0.5" />
      <path d="M20 40 L42 20 L64 40 V76 H20 Z" fill="var(--bg)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 42 L42 18 L68 42" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="39" y="62" width="9" height="14" rx="2" fill="var(--ink)" opacity="0.8" />
      {win.slice(0, 3).map(([x, y], i) => (
        <motion.rect key={i} x={x - 4} y={y - 6} width="10" height="9" rx="2" fill={color} initial={false} animate={{ opacity: i < n ? 1 : 0.15 }} transition={{ duration: 0.6 }} />
      ))}
      <motion.g style={{ transformOrigin: "78px 70px" }} animate={{ rotate: [0, 2, -2, 0] }} transition={loop(4)}>
        <path d="M78 76 V58" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
        <path d="M70 76 Q78 62 86 76 Z" fill={color} />
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[42, 50]} spread={36} height={30} count={5} size={0.8} />
    </Scene>
  );
}
