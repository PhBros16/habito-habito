"use client";

import { motion } from "motion/react";
import type { Burst } from "./types";

export const SPR = { type: "spring" as const, stiffness: 70, damping: 14 };
export const INK = (pct: number) => `color-mix(in srgb, var(--ink) ${pct}%, transparent)`;

interface RiseProps {
  bursts: Burst[];
  onBurstDone: (id: number) => void;
  /** desenho de cada partícula, centrado em 0,0 */
  d?: string;
  color: string;
  origin?: [number, number];
  spread?: number;
  height?: number;
  count?: number;
  /** ao voltar (dir -1) as partículas caem em vez de subir */
  size?: number;
}

const DOT = "M0 -3 L0.9 -0.9 L3 0 L0.9 0.9 L0 3 L-0.9 0.9 L-3 0 L-0.9 -0.9 Z";

/** Partículas que sobem ao avançar e murcham ao voltar: o "respiro" padrão de cada toque. */
export function Rise({ bursts, onBurstDone, d = DOT, color, origin = [48, 60], spread = 30, height = 40, count = 4, size = 1 }: RiseProps) {
  return (
    <>
      {bursts.map((b) => (
        <g key={b.id}>
          {Array.from({ length: count }, (_, i) => {
            const rx = b.r[i % b.r.length];
            const ry = b.r[(i + 2) % b.r.length];
            const x = origin[0] + (rx - 0.5) * spread;
            return (
              <motion.path
                key={i}
                d={d}
                fill={color}
                style={{ x }}
                initial={{ y: origin[1], scale: 0.3 * size, opacity: 0, rotate: 0 }}
                animate={
                  b.dir > 0
                    ? { y: origin[1] - height * (0.55 + ry * 0.6), scale: [0.3 * size, size, 0.7 * size], opacity: [0, 0.95, 0], rotate: (rx - 0.5) * 60 }
                    : { y: origin[1] + height * 0.4, scale: 0.4 * size, opacity: [0, 0.5, 0] }
                }
                transition={{ duration: b.dir > 0 ? 1.1 + ry * 0.5 : 0.7, delay: b.delay + i * 0.07, ease: "easeOut" }}
                onAnimationComplete={i === count - 1 ? () => onBurstDone(b.id) : undefined}
              />
            );
          })}
        </g>
      ))}
    </>
  );
}

/** Vibração de entrada: um balanço curto para o elemento principal quando algo avança. */
export const nudge = (n: number) => ({ rotate: n % 2 ? [0, -4, 3, 0] : [0, 4, -3, 0], transition: { duration: 0.5 } });
