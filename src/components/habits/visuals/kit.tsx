"use client";

import { useId, type ReactNode } from "react";
import { motion, useAnimationFrame } from "motion/react";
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

export const loop = (dur: number, delay = 0, ease: "easeInOut" | "linear" = "easeInOut") => ({ duration: dur, repeat: Infinity, ease, delay });
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** Moldura comum das cenas: cartão arredondado com tinta suave; `over` desenha por cima, sem recorte. */
export function Scene({ color, children, over, bg = 0.1 }: { color: string; children: ReactNode; over?: ReactNode; bg?: number }) {
  const id = useId();
  return (
    <svg viewBox="0 0 96 100" width="96" height="100" className="overflow-visible">
      <defs>
        <clipPath id={id}>
          <rect x="0" y="6" width="96" height="78" rx="16" />
        </clipPath>
      </defs>
      <rect x="0" y="6" width="96" height="78" rx="16" fill={color} opacity={bg} />
      <g clipPath={`url(#${id})`}>{children}</g>
      {over}
      <line x1="0" y1="90" x2="96" y2="90" stroke={INK(8)} strokeWidth="1" />
    </svg>
  );
}

/** Cinemática de dois ossos: dado o ombro/quadril A e a mão/pé B, devolve a posição do cotovelo/joelho. */
export function ik2(ax: number, ay: number, bx: number, by: number, l1: number, l2: number, bend: 1 | -1 = 1): [number, number] {
  const dx = bx - ax, dy = by - ay;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = ax + (dx / Math.hypot(dx, dy)) * a, my = ay + (dy / Math.hypot(dx, dy)) * a;
  return [mx + bend * (-dy / Math.hypot(dx, dy)) * h, my + bend * (dx / Math.hypot(dx, dy)) * h];
}

const LIMB = { stroke: "var(--ink)", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

type Keys = { rot: number[]; times?: number[] };
const Seg = ({ len, w = 3.4, keys, T, delay = 0, c = "var(--ink)", children }: { len: number; w?: number; keys: Keys; T: number; delay?: number; c?: string; children?: ReactNode }) => (
  <motion.g
    style={{ transformOrigin: "0px 0px" }}
    animate={{ rotate: keys.rot }}
    transition={{ duration: T, repeat: Infinity, ease: "easeInOut", times: keys.times, delay }}
  >
    <line x1="0" y1="0" x2="0" y2={len} {...LIMB} stroke={c} strokeWidth={w} />
    {children && <g transform={`translate(0 ${len})`}>{children}</g>}
  </motion.g>
);

const BACK = [0, 0.25, 0.5, 0.75, 1];
// ângulos em graus: negativo = para frente (figura olha para a direita)
const GAIT = {
  run: {
    thighA: [-38, 4, 32, 4, -38],
    thighB: [32, 4, -38, 4, 32],
    shankA: [22, 16, 28, 105, 22],
    shankB: [28, 105, 22, 16, 28],
    armA: [30, 4, -38, 4, 30],
    armB: [-38, 4, 30, 4, -38],
    fore: [-85, -70, -95, -70, -85],
    lean: 7,
    bob: 1.6,
  },
  walk: {
    thighA: [-22, 0, 22, 0, -22],
    thighB: [22, 0, -22, 0, 22],
    shankA: [4, 8, 22, 55, 4],
    shankB: [22, 55, 4, 8, 22],
    armA: [20, 0, -20, 0, 20],
    armB: [-20, 0, 20, 0, -20],
    fore: [-22, -14, -26, -14, -22],
    lean: 2,
    bob: 0.9,
  },
} as const;

/**
 * Pessoa de perfil, articulada (coxa, canela, braço, antebraço), olhando para a direita.
 * A origem é o quadril; o chão fica 17 unidades abaixo. `pack` desenha uma mochila na cor dada.
 */
export function Person({ mode, T, pack, shirt = "var(--ink)" }: { mode: "run" | "walk"; T: number; pack?: string; shirt?: string }) {
  const g = GAIT[mode];
  const t = BACK;
  const leg = (thigh: readonly number[], shank: readonly number[], opacity: number) => (
    <g opacity={opacity}>
      <Seg len={8.6} w={3.8} keys={{ rot: [...thigh], times: t }} T={T}>
        <Seg len={8.6} w={3.4} keys={{ rot: [...shank], times: t }} T={T}>
          <line x1="0" y1="0" x2="3.6" y2="0.2" {...LIMB} strokeWidth="3" />
        </Seg>
      </Seg>
    </g>
  );
  const sh = { x: g.lean * 0.18, y: -13 };
  const arm = (up: readonly number[], opacity: number) => (
    <g transform={`translate(${sh.x} ${sh.y})`} opacity={opacity}>
      <Seg len={7.4} w={3.4} c={shirt} keys={{ rot: [...up], times: t }} T={T}>
        <Seg len={6.8} w={2.8} keys={{ rot: [...g.fore], times: t }} T={T} />
      </Seg>
    </g>
  );
  return (
    <motion.g animate={{ y: [0, -g.bob, 0, -g.bob, 0] }} transition={{ duration: T, repeat: Infinity, ease: "easeInOut", times: t }}>
      {leg(g.thighB, g.shankB, 0.5)}
      {arm(g.armB, 0.5)}
      {pack && <rect x={-5.2} y={-12.2} width="5.6" height="9.6" rx="2.6" fill={pack} transform={`rotate(${g.lean * 0.5})`} />}
      <line x1="0" y1="0" x2={sh.x} y2={sh.y} {...LIMB} stroke={shirt} strokeWidth="5.4" />
      <line x1="0" y1="0" x2="0" y2="-3" {...LIMB} strokeWidth="5.6" />
      <line x1={sh.x} y1={sh.y} x2={sh.x + 0.8} y2={sh.y - 3} {...LIMB} strokeWidth="3.2" />
      <circle cx={sh.x + 1.6} cy={sh.y - 7.4} r="4.3" fill="var(--ink)" />
      <path d={`M${sh.x + 3.2} ${sh.y - 8.4} q1.8 0.5 2.2 2`} stroke="var(--bg)" strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.55" />
      {leg(g.thighA, g.shankA, 1)}
      {arm(g.armA, 1)}
    </motion.g>
  );
}

/** Atualiza atributos SVG a cada quadro, direto no DOM (sem re-render do React). `t` em segundos. */
export function useTick(cb: (t: number) => void) {
  useAnimationFrame((t) => cb(t / 1000));
}
export const pts = (...p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
