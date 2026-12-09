"use client";

import { useId, useRef, type ReactNode } from "react";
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

/** Cor sólida mais clara para o membro de trás (sem transparência: evita manchas onde se sobrepõe). */
export const FAR = "color-mix(in srgb, var(--ink) 52%, var(--bg))";
const LIMB = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
type P = [number, number];

const GROUND = 15.6; // do quadril ao chão
const SHO: P = [0.6, -12.4]; // ombro (relativo ao quadril)

/** Pose da caminhada/corrida em função da fase `p` (radianos). Cada perna: quadril → joelho → tornozelo → ponta do pé. */
function pose(mode: "run" | "walk", p: number) {
  const run = mode === "run";
  const A = run ? 9.5 : 6.2; // meia-passada
  const L = run ? 9.5 : 4.2; // altura do passo
  const gy = run ? GROUND + 1 : GROUND;
  const leg = (ph: number): P[] => {
    const s = Math.sin(ph), c = Math.cos(ph);
    const fx = -A * c + (run ? 1.5 : 0.5);
    const fy = gy - L * Math.max(0, s) ** (run ? 1.3 : 1.6);
    const k = ik2(0, 0, fx, fy, 8.6, 8.6, -1);
    return [[0, 0], k, [fx, fy], [fx + 3.8, fy + (run && s > 0.2 ? -0.6 : 0)]];
  };
  const arm = (ph: number): P[] => {
    const sw = (run ? 0.95 : 0.5) * Math.cos(ph); // + = para frente
    const bend = run ? 1.35 : 0.3 + 0.25 * Math.max(0, sw);
    const e: P = [SHO[0] + 7 * Math.sin(sw), SHO[1] + 7 * Math.cos(sw)];
    const fa = sw + bend;
    return [SHO, e, [e[0] + 6.4 * Math.sin(fa), e[1] + 6.4 * Math.cos(fa)]];
  };
  return {
    near: leg(p), far: leg(p + Math.PI),
    armNear: arm(p + Math.PI), armFar: arm(p),
    bob: -(run ? 1.5 : 0.8) * Math.abs(Math.sin(p)),
  };
}

const poly = (a: P[]) => pts(...a);

/**
 * Pessoa de perfil, olhando para a direita, animada por cinemática inversa (um traço contínuo por membro).
 * A origem é o quadril; o chão fica 15.6 unidades abaixo. `pack` desenha uma mochila na cor dada.
 */
export function Person({ mode, T, pack, shirt = "var(--ink)" }: { mode: "run" | "walk"; T: number; pack?: string; shirt?: string }) {
  const body = useRef<SVGGElement>(null);
  const legNear = useRef<SVGPolylineElement>(null);
  const legFar = useRef<SVGPolylineElement>(null);
  const armNear = useRef<SVGPolylineElement>(null);
  const armFar = useRef<SVGPolylineElement>(null);
  const init = pose(mode, 0);
  useTick((t) => {
    const q = pose(mode, (t / T) * Math.PI * 2);
    legNear.current?.setAttribute("points", poly(q.near));
    legFar.current?.setAttribute("points", poly(q.far));
    armNear.current?.setAttribute("points", poly(q.armNear));
    armFar.current?.setAttribute("points", poly(q.armFar));
    body.current?.setAttribute("transform", `translate(0 ${q.bob.toFixed(2)})`);
  });
  const lean = mode === "run" ? 2.2 : 0.8;
  const sx = SHO[0] + lean, sy = SHO[1];
  return (
    <g ref={body}>
      <polyline ref={legFar} points={poly(init.far)} {...LIMB} stroke={FAR} strokeWidth="3.4" />
      <g transform={`translate(${lean} 0)`}>
        <polyline ref={armFar} points={poly(init.armFar)} {...LIMB} stroke={FAR} strokeWidth="3" />
      </g>
      {pack && <rect x={-5.4} y={-12.6} width="5.8" height="9.8" rx="2.8" fill={pack} />}
      <line x1="0" y1="0" x2={sx} y2={sy} {...LIMB} stroke={shirt} strokeWidth="6" />
      <circle cx={sx + 1.4} cy={sy - 6.6} r="4.2" fill="var(--ink)" />
      <polyline ref={legNear} points={poly(init.near)} {...LIMB} stroke="var(--ink)" strokeWidth="3.6" />
      <g transform={`translate(${lean} 0)`}>
        <polyline ref={armNear} points={poly(init.armNear)} {...LIMB} stroke="var(--ink)" strokeWidth="3.2" />
      </g>
    </g>
  );
}

/** Atualiza atributos SVG a cada quadro, direto no DOM (sem re-render do React). `t` em segundos. */
export function useTick(cb: (t: number) => void) {
  useAnimationFrame((t) => cb(t / 1000));
}
export const pts = (...p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
