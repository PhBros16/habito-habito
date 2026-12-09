"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Person, Rise, SPR } from "./kit";
import type { VisualProps } from "./types";

const loop = (dur: number, delay = 0) => ({ duration: dur, repeat: Infinity, ease: "easeInOut" as const, delay });

/** Corredor em uma estrada com colinas passando. A velocidade sobe a cada toque; a bandeira marca a meta. */
export function Runner({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const id = useId();
  const color = accentColor(habit.accent);
  const x = 12 + frac * 56;
  const active = value > 0;
  const T = active ? 0.62 : 1.1; // passo mais calmo quando ainda não começou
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
        <g transform="translate(0 52) scale(1.2)">
          <Person mode="run" T={T * 1.25} shirt={color} />
        </g>
      </motion.g>

      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x + 2, 74]} spread={14} height={16} count={4} d="M0 -2 A2 2 0 1 1 0 2 A2 2 0 1 1 0 -2" />
      <line x1="0" y1="90" x2="96" y2="90" stroke={INK(8)} strokeWidth="1" />
    </svg>
  );
}
