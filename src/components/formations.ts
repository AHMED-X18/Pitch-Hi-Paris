import { figuresAreSimulated, models, parliaments, topics, ui, type Lang, type View } from "@/data/pitch";

/** Where the 560 dots stand for each view. Pure geometry: no drawing here. */
export const N = 560;
const ROWS = 12;
const INNER = 0.36;

type RGB = [number, number, number];
export type Target = { x: number; y: number; r: number; c: RGB; heat: number };
export type Label = { key: string; text: string; x: number; y: number; align: "left" | "center" | "right"; strong?: boolean; small?: boolean; big?: boolean; width?: number };
export type Line = { key: string; x: number; y: number; length: number; angle: number; thick?: boolean };
export type Scene = { dots: Target[]; late?: { at: number; dots: Target[] }; labels: Label[]; lines: Line[]; wave?: { x: number; y: number; r: number } };
/** left and right: how far the labels may spread around the box. u: one unit of label text (a label is 1.4u high). */
export type Box = { x: number; y: number; w: number; h: number; u: number; left: number; right: number };
export type Palette = { dot: string; hot: string; cool: string };

const rgb = (h: string): RGB => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t) as RGB;

let seed = 20261130;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => (rand() + rand() + rand() + rand() - 2) / 0.577; // about N(0, 1)

/** Seats: equal spacing along each row, sorted from left to right. */
const seats = (() => {
  const radii = Array.from({ length: ROWS }, (_, k) => INNER + ((1 - INNER) * k) / (ROWS - 1));
  const total = radii.reduce((s, r) => s + r, 0);
  const counts = radii.map((r) => Math.round((N * r) / total));
  counts[ROWS - 1] += N - counts.reduce((s, c) => s + c, 0);
  return radii.flatMap((r, k) => Array.from({ length: counts[k] }, (_, j) => ({ r, f: (j + 0.5) / counts[k] }))).sort((a, b) => a.f - b.f);
})();

/** Sectors of the hemicycle: the rising topics are spread out so that each one can be pulled apart. */
const sectorTopics = (() => {
  const hot = topics.map((_, i) => i).filter((i) => topics[i].rising);
  const rest = topics.map((_, i) => i).filter((i) => !topics[i].rising);
  const step = topics.length / (hot.length + 1);
  const out: number[] = [];
  let h = 0;
  for (let s = 0; s < topics.length; s++) out.push(h < hot.length && s >= Math.floor(step * (h + 1)) ? hot[h++] : (rest.shift() ?? hot[h++]));
  return out;
})();

const people = seats.map((s) => {
  const sector = Math.min(topics.length - 1, Math.floor(s.f * topics.length));
  const t = topics[sectorTopics[sector]];
  const expected = t.level * 0.85 + 0.06 + gauss() * 0.05;
  const excess = (t.trend / 1000) * 14 * (0.4 + rand() * 0.9) + gauss() * 0.035;
  return { ...s, sector, topic: sectorTopics[sector], expected, excess, valence: Math.max(-1, Math.min(1, gauss() * 0.55 - 0.12)), shuffle: rand() };
});
const byTopic = topics.map((_, i) => people.map((p, k) => (p.topic === i ? k : -1)).filter((k) => k >= 0));
const PER_BAR = Math.min(...byTopic.map((l) => l.length));
const order = people.map((_, k) => k).sort((a, b) => people[a].shuffle - people[b].shuffle);
const rank = new Array<number>(N);
order.forEach((k, r) => (rank[k] = r));

const num = (v: number, d: number, lang: Lang) => (lang === "fr" ? v.toFixed(d).replace(".", ",") : v.toFixed(d)).replace("-", "−");
const star = figuresAreSimulated ? "*" : "";

export function buildScene(view: View, box: Box, pal: Palette, lang: Lang): Scene {
  const { u } = box;
  const dot = rgb(pal.dot), hot = rgb(pal.hot), cool = rgb(pal.cool);
  const isHot = (k: number) => !!topics[people[k].topic].rising;
  const labels: Label[] = [];
  const lines: Line[] = [];

  /* ------------------------------------------------ hemicycle views */
  const wide = (text: string, size = 1.2) => text.length * 0.56 * size * u; // estimated width of a label
  const hemi = (groups: number, gap: number, lift: (g: number) => number = () => 0, room: { side?: number; above?: number; below?: number; grow?: number } = {}) => {
    const { side = 0, above = 0, below = 0, grow = 1 } = room;
    const cx = box.x + box.w / 2;
    const reach = Math.min(cx - box.left, box.right - cx) - side;
    const R = Math.min(box.w / 2, reach / (side ? 1.09 : 1), ((box.h - above - below) * 0.94) / grow);
    const cy = box.y + above + R * grow + (box.h - above - below - R * grow) / 2;
    const at = (f: number, r: number) => {
      const g = Math.min(groups - 1, Math.floor(f * groups));
      const a = Math.PI - (f * (Math.PI - gap * (groups - 1)) + g * gap);
      const rr = r + lift(g);
      return { x: cx + Math.cos(a) * rr * R, y: cy - Math.sin(a) * rr * R, a };
    };
    const outer = (g: number, out: number) => at((g + 0.5) / groups, out);
    return { R, cx, cy, at, outer };
  };
  const ring = (g: number, n: number): "left" | "center" | "right" => (g + 0.5 === n / 2 ? "center" : g + 0.5 < n / 2 ? "right" : "left");
  const nearTop = (g: number, n: number) => Math.abs((g + 0.5) / n - 0.5) < 0.15;

  if (view === "chamber" || view === "register" || view === "valence") {
    const h = hemi(1, 0, undefined, view === "valence" ? { below: 6.4 * u } : {});
    const make = (c: (k: number) => RGB, heat: (k: number) => number): Target[] =>
      people.map((p, k) => ({ ...h.at(p.f, p.r), r: h.R * 0.0185, c: c(k), heat: heat(k) }));
    if (view === "chamber") return { dots: make(() => dot, () => 0), labels, lines, wave: { x: h.cx, y: h.cy, r: h.R } };
    if (view === "register") {
      const lit = (share: number) => make((k) => (rank[k] < N * share ? hot : dot), (k) => (rank[k] < N * share ? 0.35 : 0));
      labels.push({ key: "share", text: lang === "fr" ? "27 % → 40 %" : "27% → 40%", x: h.cx, y: h.cy - h.R * 0.1, align: "center", big: true });
      return { dots: lit(0.27), late: { at: 1500, dots: lit(0.4) }, labels, lines };
    }
    labels.push({ key: "neg", text: ui.negative[lang], x: h.cx - h.R * 0.68, y: h.cy + 2.6 * u, align: "center" });
    labels.push({ key: "pos", text: ui.positive[lang], x: h.cx + h.R * 0.68, y: h.cy + 2.6 * u, align: "center" });
    labels.push({ key: "ill", text: ui.illustration[lang], x: h.cx, y: h.cy + 5.2 * u, align: "center", small: true });
    // Left to right: from the most negative speech to the most positive
    const sorted = [...people.map((p) => p.valence)].sort((a, b) => a - b);
    return { dots: make((k) => (sorted[k] < 0 ? mix(dot, hot, Math.min(1, -sorted[k] * 1.5)) : mix(dot, cool, Math.min(1, sorted[k] * 1.5))), (k) => Math.abs(sorted[k]) * 0.8), labels, lines };
  }

  if (view === "topics" || view === "parliaments" || view === "rising") {
    const groups = view === "parliaments" ? parliaments.length : topics.length;
    const name = (g: number) => (view === "parliaments" ? parliaments[g][lang] : topics[sectorTopics[g]].name[lang] + star);
    // Long names break at spaces, so the longest word decides how much room the sides need
    const longest = Math.max(...Array.from({ length: groups }, (_, g) => Math.max(...name(g).split(" ").map((x) => wide(x)))));
    const h =
      view === "rising"
        ? hemi(groups, 0.035, (g) => (topics[sectorTopics[g]].rising ? 0.13 : 0), { above: 4 * u, grow: 1.22 })
        : hemi(groups, view === "parliaments" ? 0.07 : 0.035, undefined, { side: longest, above: 4.5 * u, grow: 1.05 });
    const limit = Math.max(longest, 9 * u);
    for (let g = 0; g < groups; g++) {
      const up = view === "rising" && topics[sectorTopics[g]].rising;
      if (view === "rising" && !up) continue;
      const p = h.outer(g, up ? 1.09 : 1.07);
      labels.push({ key: `s${g}`, text: name(g), x: p.x, y: p.y - (up ? 2.4 : nearTop(g, groups) ? 1.6 : 0.4) * u, align: up ? "center" : ring(g, groups), strong: up, small: !up, width: up ? undefined : limit });
    }
    return {
      dots: people.map((p, k) => ({ ...h.at(p.f, p.r), r: h.R * (view === "rising" && isHot(k) ? 0.0215 : 0.0185), c: view === "rising" && isHot(k) ? hot : dot, heat: view === "rising" && isHot(k) ? 0.55 : 0 })),
      labels,
      lines,
    };
  }

  /* ------------------------------------------------ method views */
  if (view === "table") {
    const cols = 28, rows = N / cols;
    const s = Math.min(box.w / cols, (box.h * 0.9) / rows);
    const x0 = box.x + (box.w - s * cols) / 2, y0 = box.y + (box.h - s * rows) / 2;
    return { dots: people.map((_, k) => ({ x: x0 + ((k % cols) + 0.5) * s, y: y0 + (Math.floor(k / cols) + 0.5) * s, r: s * 0.27, c: dot, heat: 0 })), labels, lines };
  }
  if (view === "scores") {
    const bins = 40;
    const sorted = people.map((p, k) => ({ k, v: p.expected + p.excess })).sort((a, b) => a.v - b.v);
    const lo = sorted[6].v, hi = sorted[N - 7].v;
    const fill = new Array<number>(bins).fill(0);
    const place = new Array<{ b: number; s: number }>(N);
    for (const { k, v } of sorted) { const b = Math.max(0, Math.min(bins - 1, Math.floor(((v - lo) / (hi - lo)) * bins))); place[k] = { b, s: fill[b]++ }; }
    const top = Math.max(...fill);
    const s = Math.min(box.w / bins, (box.h - 6 * u) / (top + 0.5));
    const x0 = box.x + (box.w - s * bins) / 2, y0 = box.y + box.h - 6 * u - (box.h - 6 * u - s * (top + 0.5)) / 2;
    lines.push({ key: "axis", x: x0, y: y0, length: s * bins, angle: 0 });
    labels.push({ key: "calm", text: ui.calm[lang], x: x0, y: y0 + 2 * u, align: "left" }, { key: "intense", text: ui.intense[lang], x: x0 + s * bins, y: y0 + 2 * u, align: "right" });
    labels.push({ key: "ill", text: ui.illustration[lang], x: box.x + box.w / 2, y: y0 + 4.6 * u, align: "center", small: true });
    return { dots: people.map((_, k) => ({ x: x0 + (place[k].b + 0.5) * s, y: y0 - (place[k].s + 0.6) * s, r: s * 0.4, c: mix(dot, hot, Math.max(0, (place[k].b / bins - 0.45) * 1.7)), heat: 0 })), labels, lines };
  }
  if (view === "expected" || view === "excess") {
    const S = Math.min(box.w, box.h - 6 * u);
    const x0 = box.x + (box.w - S) / 2, y0 = Math.min(box.y + (box.h + S) / 2 - 2 * u, box.y + box.h - 5 * u);
    const X = (v: number) => x0 + ((v - 0.2) / 0.65) * S;
    const flat = view === "excess";
    const mid = y0 - S * 0.42;
    // The diagonal « observed = expected » tips over and becomes the zero line
    lines.push(flat ? { key: "axis", x: x0, y: mid, length: S * 1.02, angle: 0, thick: true } : { key: "axis", x: x0, y: y0, length: S * 1.3, angle: -Math.atan2(S * 0.82, S), thick: true });
    if (flat) {
      labels.push({ key: "above", text: ui.above[lang], x: x0, y: mid - S * 0.5, align: "left", strong: false }, { key: "below", text: ui.below[lang], x: x0, y: mid + S * 0.3, align: "left" });
    } else {
      labels.push({ key: "obs", text: ui.observed[lang], x: x0, y: y0 - S * 0.93, align: "left" }, { key: "exp", text: ui.expected[lang], x: x0 + S, y: y0 + 1.6 * u, align: "right" });
    }
    labels.push({ key: "ill", text: ui.illustration[lang], x: x0, y: y0 + 3.8 * u, align: "left", small: true });
    return {
      dots: people.map((p, k) => ({
        x: X(p.expected),
        y: flat ? mid - (p.excess / 0.65) * S * 1.35 : y0 - ((p.expected - 0.2 + p.excess * 1.1) / 0.65) * S * 0.82,
        r: S * 0.0105,
        c: flat && isHot(k) ? hot : dot,
        heat: flat && isHot(k) ? 0.3 : 0,
      })),
      labels,
      lines,
    };
  }

  /* ------------------------------------------------ result views */
  if (view === "errors") {
    const high = 6, long = 30;
    const s = Math.min((box.w - 7 * u) / long, (box.h - 4 * u - models.length * 2.4 * u) / (models.length * (high + 0.8)));
    const head = Math.max(1.8 * s, 2.4 * u), rowH = head + s * (high + 0.8);
    const max = Math.max(...models.map((m) => m.error));
    const x0 = box.x;
    const y0 = box.y + 4 * u + (box.h - 4 * u - rowH * models.length) / 2;
    labels.push({ key: "axis", text: ui.errorAxis[lang], x: x0, y: y0 - 2.8 * u, align: "left", small: true });
    const dots: Target[] = new Array(N);
    let next = 0;
    models.forEach((m, i) => {
      const n = Math.round((m.error / max) * high * long);
      const y = y0 + i * rowH;
      const ours = i === models.length - 1;
      labels.push({ key: `m${i}`, text: m.name[lang], x: x0, y: y + head - 1.3 * u, align: "left", strong: false });
      labels.push({ key: `v${i}`, text: num(m.error, 3, lang) + star, x: x0 + (Math.ceil(n / high) + 0.6) * s, y: y + head + (s * high) / 2, align: "left", strong: ours });
      for (let j = 0; j < n && next < N; j++, next++)
        dots[order[next]] = { x: x0 + (Math.floor(j / high) + 0.5) * s, y: y + head + s * ((j % high) + 0.5), r: s * 0.4, c: ours ? hot : dot, heat: 0 };
    });
    for (; next < N; next++) dots[order[next]] = { x: x0 + rand() * 4, y: y0 + box.h * 0.4, r: 0, c: dot, heat: 0 };
    return { dots, labels, lines };
  }

  // level, trend, intervals: one row of dots per topic
  const level = view === "level";
  const value = (i: number) => (level ? topics[i].level : topics[i].trend);
  const rows = topics.map((_, i) => i).sort((a, b) => value(b) - value(a));
  const max = Math.max(...topics.map((t) => (level ? t.level : Math.abs(t.trend))));
  const count = (v: number) => Math.round((Math.abs(v) / max) * PER_BAR);
  const cols = Math.ceil(PER_BAR / 2);
  const negCols = level ? 0 : Math.ceil(Math.max(0, ...topics.map((t) => (t.trend < 0 ? count(t.trend) : 0))) / 2) + 2;
  const nameW = Math.max(...topics.map((t) => wide(t.name[lang], 1.4))) + 1.5 * u, valueW = 6 * u;
  const rowH = (box.h - 4 * u) / topics.length;
  const s = Math.min(rowH / 2.5, (box.w - nameW - valueW) / (cols + negCols));
  const zero = box.x + nameW + negCols * s;
  const y0 = box.y + 4 * u;
  labels.push({ key: "axis", text: (level ? ui.levelAxis : ui.trendAxis)[lang] + star, x: box.x, y: box.y + 1.2 * u, align: "left", small: true });
  if (!level) lines.push({ key: "zero", x: zero, y: y0, length: rowH * topics.length, angle: Math.PI / 2 });
  const loudest = topics.reduce((b, t, i) => (t.level > topics[b].level ? i : b), 0);
  const dots: Target[] = new Array(N);
  rows.forEach((i, row) => {
    const v = value(i), n = count(v), y = y0 + (row + 0.5) * rowH, dir = v < 0 ? -1 : 1;
    const mark = level ? i === loudest : !!topics[i].rising;
    labels.push({ key: `t${i}`, text: topics[i].name[lang], x: box.x, y, align: "left", strong: mark });
    const end = zero + (v < 0 ? 0.7 : Math.ceil(n / 2) + 0.7) * s;
    const ci = view === "intervals";
    labels.push({ key: `w${i}`, text: level ? num(v, 2, lang) : (v > 0 ? "+" : "") + num(v, 1, lang), x: ci && v >= 0 ? Math.max(end, zero + ((topics[i].high / max) * cols + 0.6) * s) : end, y, align: "left", strong: mark });
    if (ci) {
      const px = (w: number) => zero + (w / max) * cols * s;
      lines.push({ key: `ci${i}`, x: px(topics[i].low), y: y + s * 1.25, length: Math.max(2, px(topics[i].high) - px(topics[i].low)), angle: 0, thick: true });
    }
    byTopic[i].forEach((k, j) => {
      dots[k] = j < n
        ? { x: zero + dir * (Math.floor(j / 2) + 0.5) * s, y: y + ((j % 2) - 0.5) * s, r: s * 0.4, c: mark ? hot : dot, heat: mark && !level ? 0.2 : 0 }
        : { x: zero, y, r: 0, c: dot, heat: 0 };
    });
  });
  return { dots, labels, lines };
}
