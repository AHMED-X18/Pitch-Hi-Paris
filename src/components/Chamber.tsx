"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildScene, N, type Box, type Palette, type Target } from "@/components/formations";
import type { Lang, View } from "@/data/pitch";

const MOVE = 1150; // ms for one dot to reach its place
const SPREAD = 450; // the dots do not all leave at once
const copy = (d: Target): Target => ({ ...d, c: [...d.c] });
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Same three layouts as globals.css: stacked, short (phone on its side) and wide. */
function place(w: number, h: number): Box {
  const smallest = w > h && w < 640 ? 7.5 : 8.4; // labels stay at 10px or more, 9px on the smallest phones held sideways
  if (h >= w) {
    const u = Math.max(smallest, Math.min(w / 46, h / 80));
    const top = Math.max(48, 5.5 * u);
    return { x: w * 0.06, y: top, w: w * 0.88, h: h * 0.43 - top - u, u, left: 6, right: w - 6 };
  }
  const u = Math.max(smallest, Math.min(w / 100, h / 56.25));
  if (h <= 500) return { x: w * 0.54, y: 46, w: w * 0.43, h: h - 46 - 26, u, left: w * 0.515, right: w - 6 };
  const top = Math.max(52, 5.2 * u);
  const height = Math.min(46 * u, h - 2 * top);
  return { x: w * 0.51, y: (h - height) / 2, w: w * 0.45, h: height, u, left: w * 0.495, right: w - 8 };
}

type Live = { from: Target[]; to: Target[]; start: number; now: Target[] };

/** The 560 seats, drawn on a canvas, with their labels and axes laid on top. */
export function Chamber({ view, palette, lang }: { view: View; palette: Palette; lang: Lang }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<Live | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = host.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scene = useMemo(() => {
    if (!size) return null;
    const { w, h } = size;
    const box = place(w, h);
    return { ...buildScene(view, box, palette, lang), u: box.u, w, h };
  }, [view, palette, lang, size]);

  useEffect(() => {
    if (!scene) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(scene.w * dpr);
    cv.height = Math.round(scene.h * dpr);
    const go = (to: Target[]) => {
      const from = live.current?.now ?? to;
      live.current = { from: from.map(copy), to, start: performance.now(), now: from.map(copy) };
      if (still) live.current.start = -1e9;
    };
    go(scene.dots);
    const timer = scene.late ? setTimeout(() => go(scene.late!.dots), still ? 0 : scene.late.at) : undefined;
    const hot = [1, 3, 5].map((k) => parseInt(palette.hot.slice(k, k + 2), 16));
    let raf = 0;
    const draw = (t: number) => {
      const l = live.current!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, scene.w, scene.h);
      for (let k = 0; k < N; k++) {
        const a = l.from[k], b = l.to[k], d = l.now[k];
        const p = Math.max(0, Math.min(1, (t - l.start - (k / N) * SPREAD) / MOVE));
        const e = ease(p), arc = Math.sin(p * Math.PI) * 0.06;
        d.x = a.x + (b.x - a.x) * e + (b.y - a.y) * arc;
        d.y = a.y + (b.y - a.y) * e - (b.x - a.x) * arc;
        d.r = a.r + (b.r - a.r) * e;
        d.heat = a.heat + (b.heat - a.heat) * e;
        for (let i = 0; i < 3; i++) d.c[i] = a.c[i] + (b.c[i] - a.c[i]) * e;
        if (d.r < 0.1) continue;
        // Emotional seats tremble; on the opening view a wave of emotion crosses the chamber
        let x = d.x, y = d.y, r = d.r, w = 0;
        if (!still && d.heat > 0.01) { x += Math.sin(t / 90 + k * 1.7) * d.heat * d.r * 0.5; y += Math.cos(t / 75 + k * 2.3) * d.heat * d.r * 0.5; }
        if (scene.wave && !still) {
          const dx = d.x - scene.wave.x, dy = scene.wave.y - d.y;
          const f = 1 - Math.atan2(dy, dx) / Math.PI;
          w = Math.exp(-(((f - (((t / 5200) % 1) * 1.5 - 0.25)) / 0.085) ** 2));
          r *= 1 + w * 0.35;
        }
        const c = d.c.map((v, i) => Math.round(v + (hot[i] - v) * w));
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 6.2832);
        ctx.fill();
      }
      if (still && t - l.start > MOVE + SPREAD && !scene.late) return;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [scene, palette]);

  return (
    <div ref={host} className="chamber" aria-hidden style={{ "--lu": `${scene?.u ?? 10}px` } as React.CSSProperties}>
      <canvas ref={canvas} />
      {scene?.lines.map((l) => (
        <i key={l.key} className={`line ${l.thick ? "line-thick" : ""}`} style={{ width: l.length, transform: `translate(${l.x}px, ${l.y}px) rotate(${l.angle}rad)` }} />
      ))}
      {scene?.labels.map((l) => (
        <span key={l.key} className="mark" style={{ transform: `translate(${l.x}px, ${l.y}px)` }}>
          <span className={`mark-${l.align} ${l.strong ? "mark-strong" : ""} ${l.small ? "mark-small" : ""} ${l.big ? "mark-big" : ""}`} style={l.width ? { whiteSpace: "normal", width: "max-content", maxWidth: l.width } : undefined}>{l.text}</span>
        </span>
      ))}
    </div>
  );
}
