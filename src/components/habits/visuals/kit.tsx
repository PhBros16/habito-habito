"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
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
  const A = run ? 8 : 5.6; // meia-passada
  const L = run ? 6.2 : 3.4; // altura do passo
  const gy = run ? GROUND + 0.6 : GROUND;
  const leg = (ph: number): P[] => {
    const s = Math.sin(ph), c = Math.cos(ph);
    const sw = Math.max(0, s);
    const fx = -A * c + (run ? 1 : 0.4);
    const fy = gy - L * sw ** 1.4;
    const k = ik2(0, 0, fx, fy, 8.6, 8.6, -1);
    const toe = (run ? 3.4 : 3.8);
    return [[0, 0], k, [fx, fy], [fx + toe, fy + (sw > 0.3 ? 0.9 : 0)]];
  };
  const arm = (ph: number): P[] => {
    const sw = (run ? 0.8 : 0.42) * Math.cos(ph); // + = para frente
    const bend = run ? 1.25 + 0.25 * Math.max(0, sw) : 0.25 + 0.3 * Math.max(0, sw);
    const e: P = [SHO[0] + 6.6 * Math.sin(sw), SHO[1] + 6.6 * Math.cos(sw)];
    const fa = sw + bend;
    return [SHO, e, [e[0] + 6 * Math.sin(fa), e[1] + 6 * Math.cos(fa)]];
  };
  return {
    near: leg(p), far: leg(p + Math.PI),
    armNear: arm(p + Math.PI), armFar: arm(p),
    bob: -(run ? 1.2 : 0.7) * Math.abs(Math.sin(p)),
  };
}

/** Membro afilado: o primeiro osso é mais grosso que o segundo, tudo com pontas redondas (juntas contínuas). */
const Limb = ({ r, c, w1, w2, w3 }: { r: React.Ref<SVGGElement>; c: string; w1: number; w2: number; w3?: number }) => (
  <g ref={r} stroke={c} {...LIMB}>
    <line strokeWidth={w1} /><line strokeWidth={w2} />{w3 != null && <line strokeWidth={w3} />}
  </g>
);
const setLimb = (g: SVGGElement | null, pts3: P[]) => {
  if (!g) return;
  const ls = g.children;
  for (let i = 0; i < ls.length; i++) {
    const a = pts3[i], b = pts3[i + 1];
    ls[i].setAttribute("x1", a[0].toFixed(2)); ls[i].setAttribute("y1", a[1].toFixed(2));
    ls[i].setAttribute("x2", b[0].toFixed(2)); ls[i].setAttribute("y2", b[1].toFixed(2));
  }
};

/**
 * Pessoa de perfil, olhando para a direita, animada por cinemática inversa.
 * A origem é o quadril; o chão fica 15.6 unidades abaixo. `pack` desenha uma mochila na cor dada.
 */
export function Person({ mode, T, pack, shirt = "var(--ink)" }: { mode: "run" | "walk"; T: number; pack?: string; shirt?: string }) {
  const body = useRef<SVGGElement>(null);
  const legNear = useRef<SVGGElement>(null);
  const legFar = useRef<SVGGElement>(null);
  const armNear = useRef<SVGGElement>(null);
  const armFar = useRef<SVGGElement>(null);
  const lean = mode === "run" ? 2.4 : 0.9;
  const tick = (ph: number) => {
    const q = pose(mode, ph);
    const sh = (a: P[]): P[] => a.map(([x, y]) => [x + lean, y]);
    setLimb(legNear.current, q.near); setLimb(legFar.current, q.far);
    setLimb(armNear.current, sh(q.armNear)); setLimb(armFar.current, sh(q.armFar));
    body.current?.setAttribute("transform", `translate(0 ${q.bob.toFixed(2)})`);
  };
  useTick((t) => tick((t / T) * Math.PI * 2));
  useLayoutEffect(() => tick(0));
  const sx = SHO[0] + lean, sy = SHO[1];
  return (
    <g ref={body}>
      <Limb r={legFar} c={FAR} w1={4.4} w2={3.5} w3={3} />
      <Limb r={armFar} c={FAR} w1={3.4} w2={2.9} />
      {pack && <rect x={-5.6} y={-12.8} width="6" height="10" rx="3" fill={pack} />}
      <line x1="0.2" y1="-0.5" x2={sx} y2={sy + 0.5} {...LIMB} stroke={shirt} strokeWidth="7" />
      <line x1={sx} y1={sy} x2={sx + 0.9} y2={sy - 3.6} {...LIMB} stroke="var(--ink)" strokeWidth="3" />
      <circle cx={sx + 1.5} cy={sy - 6.6} r="4" fill="var(--ink)" />
      <Limb r={legNear} c="var(--ink)" w1={4.6} w2={3.6} w3={3.1} />
      <Limb r={armNear} c="var(--ink)" w1={3.6} w2={3} />
    </g>
  );
}

/** Atualiza atributos SVG a cada quadro, direto no DOM (sem re-render do React). `t` em segundos. */
export function useTick(cb: (t: number) => void) {
  useAnimationFrame((t) => cb(t / 1000));
}
export const pts = (...p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
