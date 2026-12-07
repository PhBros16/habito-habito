"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const Tree = ({ x, h, c }: { x: number; h: number; c: string }) => (
  <g>
    <rect x={x - 1} y={72 - h * 0.4} width="2" height={h * 0.4} fill="var(--ink)" opacity="0.5" />
    <path d={`M${x} ${72 - h} L${x + h * 0.32} ${72 - h * 0.35} H${x - h * 0.32} Z`} fill={c} />
  </g>
);

/** Caminhante com mochila numa trilha: árvores passam devagar, a passada é calma. */
export function Walker({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const active = value > 0;
  const T = active ? 0.95 : 1.6;
  const x = 12 + clamp01(frac) * 52;
  const st = { stroke: "var(--ink)", strokeWidth: 3, strokeLinecap: "round" as const, fill: "none" };
  const leg = (a: number[], b: number[]) => (
    <motion.g style={{ transformOrigin: "0px 0px" }} animate={{ rotate: a }} transition={loop(T)}>
      <line x1="0" y1="0" x2="0" y2="8" {...st} />
      <motion.g style={{ transformOrigin: "0px 8px" }} animate={{ rotate: b }} transition={loop(T)}>
        <line x1="0" y1="8" x2="0" y2="16" {...st} />
      </motion.g>
    </motion.g>
  );
  return (
    <Scene color={color} bg={0.12}>
      <circle cx="74" cy="24" r="8" fill={color} opacity="0.35" />
      <motion.g animate={{ x: [0, -40] }} transition={loop(active ? 9 : 20, 0, "linear")}>
        {[0, 40, 80, 120].map((o, i) => (
          <g key={o} opacity="0.55">
            <Tree x={o + 10 + (i % 2) * 6} h={26 + (i % 3) * 5} c={color} />
          </g>
        ))}
      </motion.g>
      <motion.g animate={{ x: [0, -30] }} transition={loop(active ? 5 : 11, 0, "linear")}>
        {[0, 30, 60, 90, 120].map((o, i) => (
          <Tree key={o} x={o + 8 + (i % 2) * 9} h={18 + (i % 2) * 6} c={color} />
        ))}
      </motion.g>
      <path d="M0 72 H96 V84 H0 Z" fill={color} opacity="0.5" />
      <path d="M0 78 Q24 75 48 78 T96 78" stroke="var(--bg)" strokeWidth="1.4" fill="none" opacity="0.6" strokeDasharray="4 6" />
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <ellipse cx="0" cy="74" rx="8" ry="2" fill="var(--ink)" opacity="0.14" />
        <g transform="translate(0 56)">
          <motion.g animate={{ y: [0, -1, 0] }} transition={loop(T / 2)}>
            {leg([-26, 26, -26], [4, 34, 4])}
            {leg([26, -26, 26], [34, 4, 34])}
            <line x1="0" y1="0" x2="0" y2="-14" {...st} />
            <circle cx="1" cy="-19" r="4.4" fill="var(--ink)" />
            <rect x="-8" y="-14" width="7" height="11" rx="3" fill={color} />
            <motion.line x1="0" y1="-12" x2="0" y2="-3" {...st} animate={{ rotate: [20, -20, 20] }} transition={loop(T)} style={{ transformOrigin: "0px -12px" }} />
          </motion.g>
        </g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x, 74]} spread={14} height={16} count={4} d="M0 -2 A2 2 0 1 1 0 2 A2 2 0 1 1 0 -2" />
    </Scene>
  );
}
