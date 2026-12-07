"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";
import { useId } from "react";

const BITES: [number, number, number][] = [[30, 44, 17], [30, 62, 17], [66, 44, 17], [66, 62, 17], [48, 32, 12], [48, 76, 12]];

/** Maçã que vai sendo mordida (frutas, porções); no final sobra o miolo. */
export function Apple({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const id = useId();
  const color = accentColor(habit.accent);
  const f = clamp01(frac) * BITES.length;
  return (
    <Scene color={color}>
      <mask id={id}>
        <rect x="0" y="0" width="96" height="100" fill="white" />
        {BITES.map(([cx, cy, r], i) => (
          <motion.circle key={i} cx={cx} cy={cy} fill="black" initial={false} animate={{ r: clamp01(f - i) * r }} transition={{ duration: 0.5, ease: "easeOut" }} />
        ))}
      </mask>
      <ellipse cx="48" cy="80" rx="22" ry="3" fill="var(--ink)" opacity="0.1" />
      <path d="M44 40 Q48 36 52 40 V70 Q48 74 44 70 Z" fill="var(--ink)" opacity="0.22" />
      <g>
        <circle cx="48" cy="54" r="1.2" fill="var(--ink)" opacity="0.5" />
      </g>
      <g mask={`url(#${id})`}>
        <path d="M48 34 C40 28 26 32 26 48 C26 64 38 78 48 73 C58 78 70 64 70 48 C70 32 56 28 48 34 Z" fill={color} />
        <path d="M32 42 Q31 52 35 60" stroke="var(--bg)" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.45" />
      </g>
      <path d="M48 34 Q47 26 52 21" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8" />
      <motion.path d="M50 27 Q58 19 66 24 Q58 31 50 27 Z" fill={color} style={{ transformOrigin: "50px 27px", filter: "brightness(0.85)" }} animate={{ rotate: [0, 6, -3, 0] }} transition={loop(3.6)} />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 56]} spread={36} height={30} count={5} size={0.7} />
    </Scene>
  );
}
