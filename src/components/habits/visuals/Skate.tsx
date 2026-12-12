"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import { accentColor } from "../shared";
import { FAR, Rise, Scene, SPR, clamp01, ik2, loop, pts, useTick } from "./kit";
import type { VisualProps } from "./types";

type P = [number, number];
const FOOT_Y = 66.6;

/** Skatista de perfil em cima do skate: flexiona os joelhos ao rolar e dá um ollie a cada toque. */
export function Skate({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const x = (clamp01(frac) - 0.5) * 18;
  const last = bursts.length ? bursts[bursts.length - 1].id : 0;
  const legB = useRef<SVGPolylineElement>(null);
  const legF = useRef<SVGPolylineElement>(null);
  const armA = useRef<SVGPolylineElement>(null);
  const armB = useRef<SVGPolylineElement>(null);
  const torso = useRef<SVGLineElement>(null);
  const head = useRef<SVGGElement>(null);
  useTick((t) => {
    const crouch = 0.5 + 0.5 * Math.sin(t * 2.2);
    const hip: P = [47.5, 50.5 + 2.6 * crouch];
    const sho: P = [hip[0] + 3 + crouch * 1.6, hip[1] - 14 + crouch * 1.4];
    const foot = (fx: number): P[] => [hip, ik2(hip[0], hip[1], fx, FOOT_Y, 9.4, 9.4, -1), [fx, FOOT_Y], [fx + 4, FOOT_Y]];
    legB.current?.setAttribute("points", pts(...foot(41)));
    legF.current?.setAttribute("points", pts(...foot(55)));
    const arm = (side: number): P[] => {
      const hand: P = [sho[0] + side * 11 + 1.5 * Math.sin(t * 2.2), sho[1] + 7 + 2 * Math.cos(t * 2.2 + side)];
      return [sho, ik2(sho[0], sho[1], hand[0], hand[1], 7, 7, side > 0 ? 1 : -1), hand];
    };
    armA.current?.setAttribute("points", pts(...arm(1)));
    armB.current?.setAttribute("points", pts(...arm(-1)));
    torso.current?.setAttribute("x1", String(hip[0])); torso.current?.setAttribute("y1", String(hip[1]));
    torso.current?.setAttribute("x2", String(sho[0])); torso.current?.setAttribute("y2", String(sho[1]));
    head.current?.setAttribute("transform", `translate(${(sho[0] + 1.6).toFixed(2)} ${(sho[1] - 5.8).toFixed(2)})`);
  });
  const limb = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Scene color={color} bg={0.12}>
      <circle cx="74" cy="26" r="7" fill={color} opacity="0.3" />
      <path d="M0 70 Q24 62 48 69 T96 66 V84 H0 Z" fill={color} opacity="0.3" />
      <rect x="0" y="72" width="96" height="12" fill={color} opacity="0.35" />
      <motion.g animate={{ x: [0, -24] }} transition={loop(1.1, 0, "linear")}>
        {[0, 24, 48, 72, 96, 120].map((o) => (
          <rect key={o} x={o + 4} y="77" width="12" height="2.4" rx="1.2" fill="var(--bg)" opacity="0.75" />
        ))}
      </motion.g>
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <motion.g
          key={last}
          style={{ transformOrigin: "48px 70px" }}
          animate={last ? { y: [0, -11, 0], rotate: [0, -9, 0] } : { y: 0 }}
          transition={{ duration: 0.62, ease: "easeInOut" }}
        >
          <polyline ref={legB} {...limb} stroke={FAR} strokeWidth="3.6" />
          <polyline ref={armB} {...limb} stroke={FAR} strokeWidth="3" />
          <line ref={torso} {...limb} stroke={color} strokeWidth="7" />
          <g ref={head}><circle r="4.2" fill="var(--ink)" /></g>
          <polyline ref={legF} {...limb} stroke="var(--ink)" strokeWidth="3.8" />
          <polyline ref={armA} {...limb} stroke="var(--ink)" strokeWidth="3.2" />
          <path d="M29 68.6 H67 Q70 68.6 70.6 66.4 L67.4 66.4 H30 Q28 66.4 29 68.6 Z" fill={color} stroke="var(--ink)" strokeWidth="0.8" strokeLinejoin="round" />
          {[37, 60].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="71.4" r="2.8" fill="var(--ink)" />
              <motion.circle cx={cx} cy="71.4" r="1.2" fill="none" stroke="var(--bg)" strokeWidth="0.8" strokeDasharray="1.6 1.6" animate={{ rotate: 360 }} transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }} style={{ transformOrigin: `${cx}px 71.4px` }} />
            </g>
          ))}
        </motion.g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48 + x, 62]} spread={30} height={26} count={4} />
    </Scene>
  );
}
