"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, SPR } from "./kit";
import type { VisualProps } from "./types";

const loop = (dur: number, delay = 0) => ({ duration: dur, repeat: Infinity, ease: "easeInOut" as const, delay });

/** Corredor em uma estrada com colinas passando. A velocidade sobe a cada toque; a bandeira marca a meta. */
export function Runner({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const id = useId();
  const color = accentColor(habit.accent);
  const x = 12 + frac * 56;
  const active = value > 0;
  const T = active ? 0.62 : 1.1; // passo mais calmo quando ainda não começou
  const stroke = { stroke: "var(--ink)", strokeWidth: 3.2, strokeLinecap: "round" as const, fill: "none" };

  const limb = (a: number[], b: number[], phase: number, len1 = 9, len2 = 9) => (
    <motion.g style={{ transformOrigin: "0px 0px" }} animate={{ rotate: a }} transition={loop(T, phase)}>
      <line x1="0" y1="0" x2="0" y2={len1} {...stroke} />
      <motion.g style={{ transformOrigin: `0px ${len1}px` }} animate={{ rotate: b }} transition={loop(T, phase)}>
        <line x1="0" y1={len1} x2="0" y2={len1 + len2} {...stroke} />
      </motion.g>
    </motion.g>
  );

  return (
    <svg viewBox="0 0 96 100" width="96" height="100" className="overflow-visible">
      <defs>
        <clipPath id={id}>
          <rect x="0" y="6" width="96" height="78" rx="16" />
        </clipPath>
      </defs>
      <rect x="0" y="6" width="96" height="78" rx="16" fill={color} opacity="0.1" />
      <g clipPath={`url(#${id})`}>
        <circle cx="72" cy="26" r="9" fill={color} opacity="0.35" />
        {/* colinas distantes e próximas, em parallax */}
        <motion.g animate={{ x: [0, -48] }} transition={{ duration: active ? 7 : 16, repeat: Infinity, ease: "linear" }}>
          {[0, 48, 96].map((o) => (
            <path key={o} d={`M${o} 66 Q${o + 12} 42 ${o + 24} 56 T${o + 48} 66 V84 H${o} Z`} fill={color} opacity="0.22" />
          ))}
        </motion.g>
        <motion.g animate={{ x: [0, -32] }} transition={{ duration: active ? 3.6 : 8, repeat: Infinity, ease: "linear" }}>
          {[0, 32, 64, 96].map((o) => (
            <path key={o} d={`M${o} 72 Q${o + 8} 58 ${o + 16} 66 T${o + 32} 72 V84 H${o} Z`} fill={color} opacity="0.34" />
          ))}
        </motion.g>
        <rect x="0" y="72" width="96" height="12" fill={color} opacity="0.5" />
        <motion.g animate={{ x: [0, -24] }} transition={{ duration: active ? 0.9 : 2.2, repeat: Infinity, ease: "linear" }}>
          {[0, 24, 48, 72, 96].map((o) => (
            <rect key={o} x={o + 4} y="77" width="10" height="2" rx="1" fill="var(--bg)" opacity="0.7" />
          ))}
        </motion.g>
      </g>

      {/* bandeira de chegada */}
      <line x1="84" y1="72" x2="84" y2="48" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <motion.path
        d="M84 48 L96 52 L84 57 Z"
        fill={color}
        style={{ transformOrigin: "84px 52px" }}
        animate={{ skewY: [0, 6, -4, 0], scaleX: [1, 0.9, 1] }}
        transition={loop(1.6)}
      />

      {/* corredor */}
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <ellipse cx="2" cy="74" rx="9" ry="2" fill="var(--ink)" opacity="0.14" />
        <g transform="translate(0 60)"><motion.g animate={{ y: [0, -1.6, 0] }} transition={loop(T / 2)}>
          {limb([-38, 34, -38], [10, 70, 10], 0)}
          {limb([34, -38, 34], [70, 10, 70], 0)}
          <line x1="0" y1="0" x2="3" y2="-15" {...stroke} />
          <circle cx="5" cy="-21" r="4.6" fill="var(--ink)" />
          <g transform="translate(3 -13)">
            {limb([40, -44, 40], [-60, -20, -60], 0, 7, 7)}
            <g opacity="0.55">{limb([-44, 40, -44], [-20, -60, -20], 0, 7, 7)}</g>
          </g>
          <path d="M-2 -14 L4 -14 L3 -8 L-1 -8 Z" fill={color} />
        </motion.g></g>
      </motion.g>

      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x + 2, 74]} spread={14} height={16} count={4} d="M0 -2 A2 2 0 1 1 0 2 A2 2 0 1 1 0 -2" />
      <line x1="0" y1="90" x2="96" y2="90" stroke={INK(8)} strokeWidth="1" />
    </svg>
  );
}
