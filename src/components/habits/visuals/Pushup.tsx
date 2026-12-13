"use client";

import { useRef } from "react";
import { accentColor } from "../shared";
import { FAR, Rise, Scene, clamp01, ik2, pts, useTick } from "./kit";
import type { VisualProps } from "./types";

type P = [number, number];
const FEET: P = [20, 71.4];
const BODY = 40;
const HAND_X = 64;
const GROUND_Y = 72.4;

/** Flexão de lado: o corpo é uma tábua que pivota nos pés e os braços dobram por cinemática inversa. */
export function Pushup({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const body = useRef<SVGLineElement>(null);
  const head = useRef<SVGGElement>(null);
  const armN = useRef<SVGPolylineElement>(null);
  const armF = useRef<SVGPolylineElement>(null);
  const legs = useRef<SVGLineElement>(null);
  const period = value > 0 ? 1.7 : 2.8;
  useTick((t) => {
    const e = 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2); // 0 em baixo, 1 em cima
    const th = ((9 + 17 * e) * Math.PI) / 180;
    const sh: P = [FEET[0] + BODY * Math.cos(th), FEET[1] - BODY * Math.sin(th)];
    const hip: P = [FEET[0] + BODY * 0.5 * Math.cos(th), FEET[1] - BODY * 0.5 * Math.sin(th) - 0.6];
    const hand: P = [HAND_X, GROUND_Y];
    const el = ik2(sh[0], sh[1], hand[0], hand[1], 10, 10, 1);
    armN.current?.setAttribute("points", pts(sh, el, hand));
    armF.current?.setAttribute("points", pts([sh[0] - 1.5, sh[1]], [el[0] - 1.5, el[1]], [hand[0] - 3, hand[1]]));
    body.current?.setAttribute("x1", String(hip[0])); body.current?.setAttribute("y1", String(hip[1]));
    body.current?.setAttribute("x2", String(sh[0])); body.current?.setAttribute("y2", String(sh[1]));
    legs.current?.setAttribute("x1", String(FEET[0])); legs.current?.setAttribute("y1", String(FEET[1]));
    legs.current?.setAttribute("x2", String(hip[0])); legs.current?.setAttribute("y2", String(hip[1]));
    head.current?.setAttribute("transform", `translate(${(sh[0] + 5.2).toFixed(2)} ${(sh[1] - 2.6 - 3.2 * Math.sin(th)).toFixed(2)})`);
  });
  const limb = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Scene color={color} bg={0.12}>
      <circle cx="76" cy="24" r="7" fill={color} opacity="0.28" />
      <rect x="0" y="73" width="96" height="11" fill={color} opacity="0.4" />
      <ellipse cx="42" cy="73.4" rx="27" ry="1.8" fill="var(--ink)" opacity="0.12" />
      <polyline ref={armF} {...limb} stroke={FAR} strokeWidth="3.4" />
      <line ref={legs} {...limb} stroke="var(--ink)" strokeWidth="4.2" />
      <line ref={body} {...limb} stroke={color} strokeWidth="7.2" />
      <g ref={head}><circle r="4.4" fill="var(--ink)" /></g>
      <polyline ref={armN} {...limb} stroke="var(--ink)" strokeWidth="3.8" />
      {/* contagem: uma barra no chão que enche com a meta */}
      <rect x="14" y="78.4" width="68" height="2.6" rx="1.3" fill="var(--bg)" opacity="0.6" />
      <rect x="14" y="78.4" width={Math.max(0.01, 68 * clamp01(frac))} height="2.6" rx="1.3" fill={color} />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 46]} spread={30} height={22} count={4} />
    </Scene>
  );
}
