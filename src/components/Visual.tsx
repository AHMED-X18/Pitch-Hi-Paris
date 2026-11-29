"use client";
import { useState } from "react";
import { arousal, episode, firstYear, level, resamplings, themes, threshold, valence } from "@/data/figures";
import type { Lang, View } from "@/data/pitch";

/**
 * One drawing per idea. Every drawing sits in the same 640 x 480 frame and builds up in place:
 * nothing flies from one shape to another, so the eye always knows where to look.
 */
export const W = 640;
export const H = 480;

type P = { lang: Lang };
const pick = (lang: Lang) => (en: string, fr: string) => (lang === "fr" ? fr : en);
const num = (v: number, d: number, lang: Lang) => (lang === "fr" ? v.toFixed(d).replace(".", ",") : v.toFixed(d)).replace("-", "−");
const wait = (s: number) => ({ animationDelay: `${s}s` });

type TextProps = { x: number; y: number; children: React.ReactNode; size?: number; bold?: boolean; at?: "start" | "middle" | "end"; tone?: "ink" | "soft" | "hot" | "bg"; delay?: number };
function T({ x, y, children, size = 22, bold, at = "middle", tone = "ink", delay }: TextProps) {
  return <text x={x} y={y} fontSize={size} fontWeight={bold ? 750 : 500} textAnchor={at} fill={`var(--${tone})`} className={delay === undefined ? undefined : "fade"} style={delay === undefined ? undefined : wait(delay)}>{children}</text>;
}

/* ------------------------------------------------------------------ slide 1 */

/** The scene on the cover of the team report: one speaker, other debates, the whole chamber. */
function Opening({ lang }: P) {
  const t = pick(lang);
  const scenes: [string, string, number[]][] = [
    [t("One member", "Un député"), t("flares up on a topic", "s'emporte sur un sujet"), [4]],
    [t("Anger reaches", "La colère gagne"), t("other debates", "d'autres débats"), [2, 3, 5, 6]],
    [t("Whole chamber,", "Tout l'hémicycle,"), t("and it lasts", "et ça dure"), [0, 1, 2, 3, 4, 5, 6, 7, 8]],
  ];
  return (
    <g>
      {scenes.map(([a, b, red], q) => {
        const cx = 106 + q * 214;
        return (
          <g key={q} className="fade" style={wait(0.2 + q * 1.1)}>
            {Array.from({ length: 9 }, (_, k) => {
              const f = Math.PI * (1 - k / 8), x = (cx + Math.cos(f) * 84).toFixed(1), y = (262 - Math.sin(f) * 112).toFixed(1);
              const on = red.includes(k);
              return (
                <g key={k} transform={`translate(${x} ${y})`} fill={on ? "var(--hot)" : "var(--dot)"} opacity={on ? 1 : 0.55}>
                  <circle cy={-12} r={8} />
                  <path d="M-12 14 V8 A12 10 0 0 1 12 8 V14 Z" />
                </g>
              );
            })}
            <rect x={cx - 22} y={258} width={44} height={18} rx={3} fill="var(--faint)" />
            <T x={cx} y={326} size={22} bold>{a}</T>
            <T x={cx} y={354} size={20} tone={q === 2 ? "hot" : "ink"}>{b}</T>
            {q < 2 && <path d={`M${cx + 98} 318 h14 m-6 -6 l6 6 l-6 6`} fill="none" stroke="var(--soft)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
    </g>
  );
}

function Fever({ lang }: P) {
  const t = pick(lang), s = 33, x0 = 20, y0 = 70;
  return (
    <g>
      <T x={x0} y={46} at="start">{t("Out of 100 speeches, the emotional ones", "Sur 100 discours, les discours émotionnels")}</T>
      {Array.from({ length: 100 }, (_, k) => {
        const x = x0 + (k % 10) * s, y = y0 + Math.floor(k / 10) * s, kind = k < 27 ? 1 : k < 40 ? 2 : 0;
        return (
          <g key={k}>
            <rect x={x} y={y} width={s - 6} height={s - 6} rx={5} fill="var(--faint)" />
            {kind > 0 && <rect x={x} y={y} width={s - 6} height={s - 6} rx={5} fill={kind === 1 ? "var(--dot)" : "var(--hot)"} className="pop" style={wait(kind === 1 ? 0.2 + k * 0.02 : 1.5 + (k - 27) * 0.07)} />}
          </g>
        );
      })}
      <T x={390} y={150} at="start" size={70} bold delay={0.6}>{t("27%", "27 %")}</T>
      <T x={392} y={184} at="start" tone="soft" delay={0.6}>{t("2007 legislature", "législature 2007")}</T>
      <T x={390} y={310} at="start" size={70} bold tone="hot" delay={1.7}>{t("40%", "40 %")}</T>
      <T x={392} y={344} at="start" tone="soft" delay={1.7}>{t("2022 legislature", "législature 2022")}</T>
    </g>
  );
}

/** Topic, moment, climate: the same grid lit in three ways. */
function Stakes({ lang }: P) {
  const t = pick(lang), n = 7, s = 25;
  const kinds: [string, string, (i: number, j: number) => boolean][] = [
    [t("A serious", "Un sujet"), t("topic", "grave"), (i) => i === 3],
    [t("An intense", "Un moment"), t("moment", "intense"), (_, j) => j === 3],
    [t("A lasting", "Un climat"), t("climate", "durable"), (i, j) => j >= 2 && i !== 6],
  ];
  return (
    <g>
      {kinds.map(([a, b, on], q) => {
        const x0 = 28 + q * 208, y0 = 110;
        return (
          <g key={q} className="fade" style={wait(0.2 + q * 1.1)}>
            {Array.from({ length: n * n }, (_, k) => {
              const i = Math.floor(k / n), j = k % n;
              return <rect key={k} x={x0 + j * s} y={y0 + i * s} width={s - 5} height={s - 5} rx={4} fill={on(i, j) ? "var(--hot)" : "var(--faint)"} />;
            })}
            <T x={x0 + (n * s) / 2 - 2} y={y0 + n * s + 42} size={25} bold>{a}</T>
            <T x={x0 + (n * s) / 2 - 2} y={y0 + n * s + 72} size={25} bold>{b}</T>
          </g>
        );
      })}
      <T x={28} y={88} at="start" size={20} tone="soft">{t("one row = one topic, one column = one period", "une ligne = un sujet, une colonne = une période")}</T>
    </g>
  );
}

function Question({ lang }: P) {
  const t = pick(lang), rows = 8, cols = 16, s = 37, x0 = 24, y0 = 80, cut = 8;
  return (
    <g>
      {Array.from({ length: rows * cols }, (_, k) => {
        const i = Math.floor(k / cols), j = k % cols, on = j < cut ? i === 4 && j > 1 : i !== 1;
        return (
          <g key={k}>
            <rect x={x0 + j * s} y={y0 + i * s} width={s - 6} height={s - 6} rx={5} fill="var(--faint)" />
            {on && <rect x={x0 + j * s} y={y0 + i * s} width={s - 6} height={s - 6} rx={5} fill="var(--hot)" className="pop" style={wait(0.2 + j * 0.16)} />}
          </g>
        );
      })}
      <line x1={x0 + cut * s - 3} x2={x0 + cut * s - 3} y1={58} y2={y0 + rows * s + 4} stroke="var(--ink)" strokeWidth={3} strokeDasharray="7 6" className="fade" style={wait(1.5)} />
      <T x={x0 + cut * s - 3} y={46} size={40} bold delay={1.5}>{t("When?", "Quand ?")}</T>
      <T x={x0 + (cut * s) / 2} y={y0 + rows * s + 34} bold delay={0.6}>{t("tied to one topic", "attachée à un sujet")}</T>
      <T x={x0 + cut * s * 1.5} y={y0 + rows * s + 34} bold delay={2.6}>{t("a lasting climate?", "un climat durable ?")}</T>
    </g>
  );
}

function Material({ lang }: P) {
  const t = pick(lang);
  const cards = [[t("National Assembly", "Assemblée nationale"), "France"], [t("Senate", "Sénat"), "France"], [t("House of Commons", "Communes"), t("United Kingdom", "Royaume-Uni")], [t("Congress", "Congrès"), t("United States", "États-Unis")]];
  return (
    <g>
      <T x={W / 2} y={92} size={84} bold tone="hot">{t("372,812", "372 812")}</T>
      <T x={W / 2} y={132} size={25}>{t("speeches, no reference score", "discours, aucune note de référence")}</T>
      {cards.map(([a, b], k) => {
        const x = 20 + (k % 2) * 308, y = 172 + Math.floor(k / 2) * 138;
        return (
          <g key={k} className="fade" style={wait(0.4 + k * 0.3)}>
            <rect x={x} y={y} width={292} height={122} rx={14} fill="var(--faint)" />
            <T x={x + 146} y={y + 58} size={25} bold>{a}</T>
            <T x={x + 146} y={y + 92} tone="soft">{b}</T>
          </g>
        );
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ slide 2 */

function Overview({ lang }: P) {
  const t = pick(lang);
  const box = (y: number, a: string, b: string, c: string, delay: number) => (
    <g className="fade" style={wait(delay)}>
      <rect x={20} y={y} width={600} height={190} rx={18} fill="var(--faint)" />
      <T x={50} y={y + 58} at="start" size={32} bold tone="hot">{a}</T>
      <T x={50} y={y + 104} at="start" size={26}>{b}</T>
      <T x={50} y={y + 148} at="start" size={26} bold>{c}</T>
    </g>
  );
  return (
    <g>
      {box(26, t("Step 1", "Étape 1"), t("How emotional is each speech?", "Quelle émotion dans chaque discours ?"), t("valence, arousal", "valence, arousal"), 0.2)}
      {box(248, t("Step 2", "Étape 2"), t("Does the rise reach most topics, and stay?", "La hausse gagne-t-elle les sujets et dure-t-elle ?"), t("level, breadth, duration, tests", "niveau, étendue, durée, tests"), 0.9)}
    </g>
  );
}

function Estimate({ lang }: P) {
  const t = pick(lang);
  const inputs = [t("word list (NRC)", "lexique (NRC)"), t("rules (VADER)", "règles (VADER)"), t("emphasis, “!”", "emphase, « ! »"), t("trained models", "modèles appris")];
  return (
    <g>
      {inputs.map((a, k) => {
        const y = 56 + k * 100;
        return (
          <g key={k}>
            <g className="fade" style={wait(0.1 + k * 0.25)}>
              <rect x={6} y={y} width={222} height={70} rx={12} fill="var(--faint)" />
              <T x={117} y={y + 44} size={23} bold>{a}</T>
            </g>
            <path d={`M228 ${y + 35} C270 ${y + 35} 270 241 310 241`} fill="none" stroke="var(--dot)" strokeWidth={4} pathLength={1} className="draw" style={wait(0.9 + k * 0.12)} />
          </g>
        );
      })}
      <g className="fade" style={wait(1.5)}>
        <circle cx={364} cy={241} r={56} fill="var(--ink)" />
        <T x={364} y={237} size={24} bold tone="bg">{t("mix", "dosage")}</T>
        <T x={364} y={262} size={18} tone="bg">{t("by score", "par score")}</T>
      </g>
      {[[t("Valence", "Valence"), t("negative", "négatif"), t("positive", "positif"), 126], [t("Arousal", "Arousal"), t("calm", "calme"), t("intense", "intense"), 320]].map(([a, b, c, y], k) => (
        <g key={k} className="fade" style={wait(1.9 + k * 0.3)}>
          <T x={452} y={Number(y) - 10} at="start" size={26} bold>{a}</T>
          <rect x={452} y={Number(y) + 6} width={180} height={18} rx={9} fill="var(--faint)" />
          <rect x={452} y={Number(y) + 6} width={90} height={18} rx={9} fill="var(--hot)" className="grow" style={wait(2.2 + k * 0.3)} />
          <T x={452} y={Number(y) + 54} at="start" size={18} tone="soft">{b}</T>
          <T x={632} y={Number(y) + 54} at="end" size={18} tone="soft">{c}</T>
        </g>
      ))}
    </g>
  );
}

function Measure({ lang }: P) {
  const t = pick(lang);
  // Invented sentence: h marks the words both negative and intense, k the other known words
  const words: [string, "h" | "k" | ""][] = lang === "fr"
    ? [["Ce", ""], ["scandale", "h"], ["menace", "h"], ["notre", ""], ["école,", "k"], ["notre", ""], ["hôpital", "k"], ["et", ""], ["notre", ""], ["avenir.", "k"]]
    : [["This", ""], ["scandal", "h"], ["threatens", "h"], ["our", ""], ["schools,", "k"], ["our", ""], ["hospitals", "k"], ["and", ""], ["our", ""], ["future.", "k"]];
  const size = 38, lines: { w: string; k: string; x: number; y: number; l: number }[] = [];
  let x = 24, y = 78;
  for (const [w, k] of words) {
    const l = w.length * size * 0.56;
    if (x + l > W - 10) { x = 24; y += 62; }
    lines.push({ w, k, x, y, l });
    x += l + 18;
  }
  return (
    <g>
      {lines.map((o, i) => (
        <g key={i}>
          {o.k === "h" && <rect x={o.x - 5} y={o.y - 36} width={o.l + 10} height={48} rx={8} fill="var(--hot)" className="grow" style={wait(1 + i * 0.25)} />}
          {o.k === "k" && <line x1={o.x} x2={o.x + o.l} y1={o.y + 10} y2={o.y + 10} stroke="var(--dot)" strokeWidth={5} className="grow" style={wait(0.4)} />}
          <text x={o.x} y={o.y} fontSize={size} fontWeight={o.k ? 700 : 450} textLength={o.l} lengthAdjust="spacingAndGlyphs" fill={o.k === "h" ? "var(--bg)" : "var(--ink)"}>{o.w}</text>
        </g>
      ))}
      <g className="fade" style={wait(2)}>
        <rect x={24} y={258} width={26} height={26} rx={6} fill="var(--hot)" /><T x={64} y={280} at="start" size={25}>{t("negative and intense: 2", "négatifs et intenses : 2")}</T>
        <line x1={24} x2={50} y1={326} y2={326} stroke="var(--dot)" strokeWidth={6} /><T x={64} y={334} at="start" size={25}>{t("all words known to NRC: 5", "mots connus de NRC : 5")}</T>
      </g>
      <g className="fade" style={wait(2.6)}>
        <T x={24} y={416} at="start" size={30} bold>{t("Index of this example:", "Indice de cet exemple :")}</T>
        <T x={W - 24} y={422} at="end" size={56} bold tone="hot">{t("2 of 5", "2 sur 5")}</T>
      </g>
    </g>
  );
}

function LevelBreadth({ lang }: P) {
  const t = pick(lang);
  const past = [0.3, 0.42, 0.25, 0.38, 0.5, 0.33, 0.45, 0.28, 0.4], X = (j: number) => 22 + j * 28, Y = (v: number) => 330 - v * 260;
  return (
    <g>
      <T x={150} y={40} size={30} bold>{t("1. Level", "1. Niveau")}</T>
      <rect x={10} y={Y(0.56)} width={284} height={Y(0) - Y(0.56)} rx={10} fill="var(--faint)" />
      <line x1={10} x2={294} y1={Y(0.56)} y2={Y(0.56)} stroke="var(--ink)" strokeWidth={3} strokeDasharray="8 6" />
      <T x={16} y={Y(0.56) - 12} at="start" size={20}>{t("95% of the past", "95 % du passé")}</T>
      <polyline points={past.map((v, j) => `${X(j)},${Y(v)}`).join(" ")} fill="none" stroke="var(--dot)" strokeWidth={5} strokeLinejoin="round" pathLength={1} className="draw" />
      <line x1={X(8)} y1={Y(past[8])} x2={274} y2={Y(0.86)} stroke="var(--hot)" strokeWidth={5} pathLength={1} className="draw" style={wait(1)} />
      <circle cx={274} cy={Y(0.86)} r={11} fill="var(--hot)" className="pop" style={wait(1.5)} />
      <T x={150} y={368} size={21}>{t("the middle theme is above", "le thème du milieu dépasse")}</T>
      <T x={320} y={218} size={54} bold tone="hot" delay={1.8}>+</T>
      <T x={490} y={40} size={30} bold>{t("2. Breadth", "2. Étendue")}</T>
      {Array.from({ length: 8 }, (_, k) => {
        const x = 366 + (k % 4) * 63, y = 92 + Math.floor(k / 4) * 120, on = [0, 1, 3, 4, 6].includes(k);
        return (
          <g key={k}>
            <rect x={x} y={y} width={54} height={104} rx={10} fill="var(--faint)" />
            {on && <rect x={x} y={y} width={54} height={104} rx={10} fill="var(--hot)" className="pop" style={wait(1.9 + k * 0.15)} />}
          </g>
        );
      })}
      <T x={490} y={368} size={21}>{t("over half the themes very high", "plus de la moitié très hauts")}</T>
      <g className="fade" style={wait(3.2)}>
        <rect x={120} y={394} width={400} height={54} rx={27} fill="var(--ink)" />
        <T x={320} y={430} size={26} bold tone="bg">{t("= abnormal half-year", "= semestre anormal")}</T>
      </g>
    </g>
  );
}

function Duration({ lang }: P) {
  const t = pick(lang), on = [0, 0, 0, 1, 1, 0, 0];
  const tests = [t("other texts", "autres textes"), t("other themes", "autres thèmes"), t("other measures", "autres mesures"), t("other sitting days", "autres jours")];
  return (
    <g>
      {on.map((v, j) => (
        <g key={j}>
          <rect x={20 + j * 87} y={60} width={76} height={76} rx={12} fill="var(--faint)" />
          {v > 0 && <rect x={20 + j * 87} y={60} width={76} height={76} rx={12} fill="var(--hot)" className="pop" style={wait(0.5 + (j - 3) * 0.5)} />}
        </g>
      ))}
      <T x={20} y={42} at="start" size={21} tone="soft">{t("one square = one half-year", "un carré = un semestre")}</T>
      <g className="fade" style={wait(1.5)}>
        <path d="M283 148 v14 h159 v-14" fill="none" stroke="var(--ink)" strokeWidth={4} />
        <T x={362} y={196} size={26} bold>{t("two in a row: an episode", "deux de suite : un épisode")}</T>
      </g>
      <T x={W / 2} y={258} size={26} delay={2.1}>{t("Does it survive if we change the choices?", "Survit-il si l'on change nos choix ?")}</T>
      {tests.map((a, k) => (
        <g key={k} className="fade" style={wait(2.4 + k * 0.25)}>
          <rect x={20 + (k % 2) * 306} y={282 + Math.floor(k / 2) * 84} width={294} height={70} rx={12} fill="var(--faint)" />
          <T x={167 + (k % 2) * 306} y={326 + Math.floor(k / 2) * 84} size={26} bold>{a}</T>
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ slide 3 */

function KeyNumbers({ lang }: P) {
  const t = pick(lang);
  const rows: [string, string, string][] = [
    [t("0 of 13", "0 sur 13"), t("half-years above the", "semestres au-dessus"), t("threshold, 2015 to 2021", "du seuil, 2015 à 2021")],
    [t("2", "2"), t("half-years where level", "semestres où niveau"), t("and breadth meet", "et étendue se rejoignent")],
    [t("6.8%", "6,8 %"), t("of redraws find it again,", "des tirages le retrouvent,"), t("80% were required", "80 % étaient exigés")],
  ];
  return (
    <g>
      {rows.map(([a, b, c], k) => (
        <g key={k} className="fade" style={wait(0.2 + k * 0.6)}>
          <T x={250} y={110 + k * 146} at="end" size={66} bold tone="hot">{a}</T>
          <T x={278} y={88 + k * 146} at="start" size={26}>{b}</T>
          <T x={278} y={122 + k * 146} at="start" size={26}>{c}</T>
        </g>
      ))}
    </g>
  );
}

function Scores({ lang }: P) {
  const t = pick(lang), X = (j: number) => 70 + j * 102, Y = (v: number) => 390 - v * 420;
  const line = (s: (number | null)[]) => s.map((v, j) => ({ v, j })).filter((p): p is { v: number; j: number } => p.v !== null);
  const draw = (s: (number | null)[], color: string, delay: number, name: string, up: boolean) => {
    const p = line(s), last = p[p.length - 1];
    return (
      <g>
        {p.slice(1).map((q, i) => {
          const o = p[i], gap = q.j - o.j > 1;
          return <line key={q.j} x1={X(o.j)} y1={Y(o.v)} x2={X(q.j)} y2={Y(q.v)} stroke={color} strokeWidth={gap ? 4 : 5} strokeLinecap="round" strokeDasharray={gap ? "3 10" : undefined} pathLength={gap ? undefined : 1} className={gap ? "fade" : "draw"} style={wait(delay + o.j * 0.25)} />;
        })}
        {p.map((q) => <circle key={q.j} cx={X(q.j)} cy={Y(q.v)} r={8} fill={color} className="pop" style={wait(delay + q.j * 0.25)} />)}
        <T x={X(0) + (up ? 0 : 0)} y={Y(p[0].v) + (up ? -18 : 36)} size={26} bold>{num(p[0].v, 2, lang)}</T>
        <T x={X(5) + 4} y={Y(last.v) + (up ? 40 : -20)} size={30} bold delay={delay + 1.4}>{num(last.v, 2, lang)}</T>
        <T x={X(3)} y={up ? Y(0.52) + 42 : Y(0.66) - 22} size={25} bold delay={delay + 0.8}>{name}</T>
      </g>
    );
  };
  return (
    <g>
      <T x={16} y={30} at="start" size={21} tone="soft">{t("Intermediate leaderboard (1 = perfect)", "Classement intermédiaire (1 = parfait)")}</T>
      {[0, 0.2, 0.4, 0.6, 0.8].map((v) => (
        <g key={v}>
          <line x1={52} x2={630} y1={Y(v)} y2={Y(v)} stroke="var(--faint)" strokeWidth={3} />
          <T x={44} y={Y(v) + 7} at="end" size={20} tone="soft">{num(v, 1, lang)}</T>
        </g>
      ))}
      {draw(valence, "var(--dot)", 0.2, t("valence", "valence"), true)}
      {draw(arousal, "var(--hot)", 0.9, t("arousal", "arousal"), false)}
      <T x={54} y={428} at="start" size={22}>{t("NRC word list alone", "lexique NRC seul")}</T>
      <T x={630} y={432} at="end" size={22}>{t("final files", "fichiers finaux")}</T>
    </g>
  );
}

/** Figure 2 of the paper. Stage 1: the level until 2021. Stage 2: the rest, and the themes below, on the same time axis. */
function Figure2({ lang, stage }: P & { stage: 1 | 2 }) {
  const t = pick(lang);
  const [at, setAt] = useState<{ i: number | null; j: number } | null>(null); // i: theme, or null for a whole half-year
  const two = stage === 2, last = two ? 18 : 13;
  const x0 = 182, cw = 23.8, X = (j: number) => x0 + (j + 0.5) * cw, Y = (v: number) => 92 - v * 112;
  const y0 = 172, ch = 16.6, base = 388, full = 44;
  const parts = (s: (number | null)[], from: number, to: number) => {
    const out: string[][] = [[]];
    for (let j = from; j <= to; j++) { const v = s[j]; if (v === null) { if (out[out.length - 1].length) out.push([]); } else out[out.length - 1].push(`${X(j)},${Y(v)}`); }
    return out.filter((p) => p.length > 1);
  };
  const limits = threshold.map((v, j) => (j === 16 ? threshold[15] : v)); // held during the episode
  const half = (j: number) => `${t("H", "S")}${(j % 2) + 1} ${firstYear + Math.floor(j / 2)}`;
  const red = (j: number) => themes.filter((x) => x.cells[j] === "1").length;
  const known = (j: number) => themes.filter((x) => x.cells[j] !== ".").length;
  const of = (j: number) => `${red(j)} ${t("of", "sur")} ${known(j)}`;
  const signed = (v: number) => (v > 0 ? "+" : "") + num(v, 2, lang);
  const colon = t(": ", " : ");
  const say = (c: string) => (c === "1" ? t("very high", "très haut") : c === "0" ? t("not very high", "pas très haut") : t("not measurable", "non mesurable"));
  const reading = () => {
    if (!at || at.j > last) return "";
    if (at.i !== null) return two ? `${themes[at.i].full[lang]}, ${half(at.j)}${colon}${say(themes[at.i].cells[at.j])}` : "";
    const v = level[at.j], l = limits[at.j];
    if (v === null || l === null) return half(at.j) + colon + t("not measurable", "non mesurable");
    return `${half(at.j)}${colon}${t("level", "niveau")} ${signed(v)}, ${t("threshold", "seuil")} ${num(l, 2, lang)}, ${of(at.j)} ${t("very high", "très hauts")}`;
  };
  const read = reading();
  const dot = (n: number, x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r={10} fill="var(--ink)" />
      <text x={x} y={y + 5} fontSize={15} fontWeight={800} textAnchor="middle" fill="var(--bg)">{n}</text>
    </g>
  );
  // Facts only: values from figure 2, context from section 4.2. The paper establishes no cause.
  const under = (j: number) => `${half(j)}${colon}${signed(level[j] ?? 0)}, ${t("below the threshold", "sous le seuil")} (${num(limits[j] ?? 0, 2, lang)})`;
  const peaks: [number, string, string][] = [
    [1, under(3), t(`No theme is very high: ${of(3)}.`, `Aucun thème n'est très haut : ${of(3)}.`)],
    [2, under(10), t(`The health crisis begins: ${of(10)} themes, half, not a majority.`, `Début de la crise sanitaire : ${of(10)}, la moitié sans majorité.`)],
    [3, under(12), t(`Only Health is very high: ${of(12)} themes.`, `Seule la Santé est très haute : ${of(12)} thèmes.`)],
  ];
  const key: [number | null, string][] = [
    [4, t(`H2 2022, H1 2023: an episode, ${of(15)} then ${of(16)} in red.`, `S2 2022, S1 2023 : un épisode, ${of(15)} puis ${of(16)} en rouge.`)],
    [null, t("It follows the June 2022 elections; no cause is isolated.", "Il suit les élections de juin 2022 ; aucune cause n'est isolée.")],
    [5, t(`H2 2023, H1 2024: still high, but ${of(17)} then ${of(18)}.`, `S2 2023, S1 2024 : niveau haut, mais ${of(17)} puis ${of(18)}.`)],
    [6, t("Health, 2020 and 2021: it lasts without reaching the others.", "Santé, 2020 et 2021 : elle dure sans gagner les autres sujets.")],
  ];
  return (
    <g>
      <rect x={x0 + episode[0] * cw} y={2} width={cw * 2} height={two ? base : 0} rx={6} fill="var(--hot)" opacity={two ? 0.16 : 0} />
      <T x={x0 - 12} y={62} at="end" size={21} bold>{t("Common", "Niveau")}</T>
      <T x={x0 - 12} y={86} at="end" size={21} bold>{t("level", "commun")}</T>
      <line x1={x0} x2={x0 + 19 * cw} y1={Y(0)} y2={Y(0)} stroke="var(--faint)" strokeWidth={3} />
      {parts(limits, 0, 13).map((p, k) => <polyline key={k} points={p.join(" ")} fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeDasharray="6 5" />)}
      {parts(level, 0, 13).map((p, k) => <polyline key={k} points={p.join(" ")} fill="none" stroke="var(--dot)" strokeWidth={4.5} strokeLinejoin="round" pathLength={1} className="draw slow" style={wait(0.2 + k * 0.7)} />)}
      {level.slice(0, 14).map((v, j) => v !== null && <circle key={j} cx={X(j)} cy={Y(v)} r={5} fill="var(--dot)" />)}
      <T x={X(0) - 8} y={Y(0.25) - 12} at="start" size={18} tone="soft">{t("threshold of the past", "seuil du passé")}</T>
      {dot(1, X(3), Y(0.13) + 20)}
      {dot(2, X(10), Y(0.2) - 20)}
      {dot(3, X(12), Y(0.11) + 20)}
      {[0, 4, 8, 14, 18].map((j) => <T key={j} x={j === 18 ? x0 + 19 * cw : x0 + j * cw + (j ? cw : 0)} y={162} at={j === 18 ? "end" : j === 0 ? "start" : "middle"} size={17} tone="soft">{firstYear + Math.floor(j / 2)}</T>)}

      {!two && (
        <g>
          <g className="fade" style={wait(1.2)}>
            <T x={20} y={230} at="start" size={56} bold tone="hot">{t("0 of 13", "0 sur 13")}</T>
            <T x={246} y={224} at="start" size={24}>{t("half-years above the threshold", "semestres au-dessus du seuil")}</T>
          </g>
          {!read && peaks.map(([n, a, b], k) => (
            <g key={n} className="fade" style={wait(1.6 + k * 0.5)}>
              {dot(n, 32, 273 + k * 66)}
              <T x={56} y={280 + k * 66} at="start" size={22} bold>{a}</T>
              <T x={56} y={305 + k * 66} at="start" size={20}>{b}</T>
            </g>
          ))}
        </g>
      )}

      {two && (
        <g>
          {parts(limits, 15, 18).map((p, k) => <polyline key={k} points={p.join(" ")} fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeDasharray="6 5" className="fade" style={wait(0.2)} />)}
          {parts(level, 15, 18).map((p, k) => <polyline key={k} points={p.join(" ")} fill="none" stroke="var(--hot)" strokeWidth={5} pathLength={1} className="draw" style={wait(0.4)} />)}
          {level.map((v, j) => j > 14 && v !== null && <circle key={j} cx={X(j)} cy={Y(v)} r={6.5} fill="var(--hot)" className="pop" style={wait(0.5 + (j - 15) * 0.2)} />)}
          <T x={X(15) - 14} y={Y(0.49) + 2} at="end" size={22} bold delay={0.6}>{signed(level[15] ?? 0)}</T>
          <rect x={58} y={149} width={14} height={14} rx={3} fill="var(--hot)" />
          <T x={80} y={162} at="start" size={16}>{t("very high", "très haut")}</T>
          {themes.map((th, i) => (
            <g key={i}>
              <T x={x0 - 12} y={y0 + i * ch + 13.5} at="end" size={17}>{th.name[lang]}</T>
              {Array.from(th.cells, (c, j) => (
                <rect key={j} x={x0 + j * cw + 1.5} y={y0 + i * ch + 1.5} width={cw - 3} height={ch - 3} rx={3} fill={c === "1" ? "var(--hot)" : c === "0" ? "var(--faint)" : "none"} stroke={c === "." ? "var(--faint)" : "none"} strokeWidth={1.2} className="fade" style={wait(0.2 + j * 0.06)} />
              ))}
            </g>
          ))}
          {/* Share of the measurable themes that are red, against one half */}
          <T x={x0 - 12} y={base - 27} at="end" size={17} bold>{t("Share in red", "Part en rouge")}</T>
          <T x={x0 - 12} y={base - 9} at="end" size={16} tone="soft">{t("line: half", "trait : moitié")}</T>
          {Array.from({ length: 19 }, (_, j) => known(j) > 0 && (
            <g key={j}>
              <rect x={X(j) - 8} y={base - full} width={16} height={full} rx={3} fill="var(--faint)" />
              <rect x={X(j) - 8} y={base - (full * red(j)) / known(j)} width={16} height={(full * red(j)) / known(j)} rx={3} fill={red(j) * 2 > known(j) ? "var(--hot)" : "var(--dot)"} className="fade" style={wait(0.4 + j * 0.06)} />
            </g>
          ))}
          <line x1={x0} x2={x0 + 19 * cw} y1={base - full / 2} y2={base - full / 2} stroke="var(--ink)" strokeWidth={2} strokeDasharray="6 4" />
          <g className="fade" style={wait(1.8)}>
            {dot(4, x0 + 16 * cw, 13)}
            {dot(5, x0 + 18 * cw, 13)}
            <rect x={x0 + 10 * cw} y={y0 + 6 * ch} width={4 * cw} height={ch} rx={4} fill="none" stroke="var(--ink)" strokeWidth={2.5} />
            {dot(6, x0 + 10 * cw - 12, y0 + 6.5 * ch)}
            {!read && key.map(([n, a], k) => (
              <g key={k}>
                {n !== null && dot(n, 22, 406 + k * 21)}
                <T x={42} y={412 + k * 21} at="start" size={17.5} bold={n === 4}>{a}</T>
              </g>
            ))}
          </g>
          {at && at.j <= last && at.i !== null && <rect x={x0 + at.j * cw} y={y0 + at.i * ch} width={cw} height={ch} rx={3} fill="none" stroke="var(--ink)" strokeWidth={2.5} pointerEvents="none" />}
        </g>
      )}
      {/* Point at the curve, a square or a bar to read it */}
      <g className="grid-area" onPointerLeave={(e) => { if (e.pointerType === "mouse") setAt(null); }}>
        {Array.from({ length: last + 1 }, (_, j) => <rect key={j} x={x0 + j * cw} y={2} width={cw} height={148} fill="transparent" onPointerEnter={() => setAt({ i: null, j })} onPointerDown={() => setAt({ i: null, j })} />)}
        {two && themes.map((_, i) => Array.from({ length: 19 }, (_, j) => <rect key={`${i}-${j}`} data-cell={`${i}-${j}`} x={x0 + j * cw} y={y0 + i * ch} width={cw} height={ch} fill="transparent" onPointerEnter={() => setAt({ i, j })} onPointerDown={() => setAt({ i, j })} />))}
        {two && Array.from({ length: 19 }, (_, j) => <rect key={`b${j}`} x={x0 + j * cw} y={base - full} width={cw} height={full} fill="transparent" onPointerEnter={() => setAt({ i: null, j })} onPointerDown={() => setAt({ i: null, j })} />)}
      </g>
      <text x={20} y={two ? 438 : 340} fontSize={two ? 19 : 20} fontWeight={750} fill="var(--ink)" className="readout">{read}</text>
    </g>
  );
}

const Yes = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 11} ${y} l8 9 l15 -18`} fill="none" stroke="var(--ink)" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />;
const No = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 9} ${y - 9} l18 18 M${x + 9} ${y - 9} l-18 18`} stroke="var(--hot)" strokeWidth={5.5} strokeLinecap="round" />;
const Maybe = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 10} ${y} h20`} stroke="var(--soft)" strokeWidth={5.5} strokeLinecap="round" />;

/** Table 1 of the paper: what we change, and whether the episode is found again. */
function Tests({ lang }: P) {
  const t = pick(lang);
  const rows: [string, string, "y" | "n" | "m"][] = [
    [t("Without duplicates", "Sans doublons"), t("same", "identique"), "y"],
    [t("Broader themes", "Thèmes élargis"), t("a year later", "un an plus tard"), "y"],
    [t("One theme removed", "Un thème retiré"), t("9 times of 10", "9 fois sur 10"), "y"],
    [t("Stricter themes", "Thèmes durcis"), t("not testable", "impossible"), "m"],
    [t("50 words or more", "Dès 50 mots"), t("lost", "perdu"), "n"],
    [t("Four other settings", "Quatre autres choix"), t("lost, 4 of 4", "perdu, 4 sur 4"), "n"],
    [t("Four close measures", "Quatre mesures voisines"), t("lost", "perdu"), "n"],
    [t("3 or 4 half-years required", "3 ou 4 semestres exigés"), t("lost", "perdu"), "n"],
  ];
  const x0 = 20, w = 600, f = resamplings.found, r = resamplings.required;
  return (
    <g>
      <T x={20} y={32} at="start" size={22} tone="soft">{t("Is the episode found again?", "Retrouve-t-on l'épisode ?")}</T>
      {rows.map(([a, b, c], k) => {
        const y = 68 + k * 37.5;
        return (
          <g key={k} className="fade" style={wait(0.2 + k * 0.3)}>
            {c === "y" ? <Yes x={36} y={y - 8} /> : c === "n" ? <No x={36} y={y - 8} /> : <Maybe x={36} y={y - 8} />}
            <T x={72} y={y} at="start" size={25}>{a}</T>
            <T x={620} y={y} at="end" size={25} bold={c !== "m"} tone={c === "n" ? "hot" : c === "m" ? "soft" : "ink"}>{b}</T>
          </g>
        );
      })}
      <g className="fade" style={wait(2.5)}>
        <T x={20} y={382} at="start" size={22}>{t("Redrawing the sitting days: close start found", "Autres jours de séance : début proche retrouvé")}</T>
        <rect x={x0} y={398} width={w} height={28} rx={8} fill="var(--faint)" />
        <rect x={x0} y={398} width={w * f} height={28} rx={8} fill="var(--hot)" className="grow" style={wait(2.8)} />
        <line x1={x0 + w * r} x2={x0 + w * r} y1={390} y2={434} stroke="var(--ink)" strokeWidth={4} />
        <T x={x0 + w * f + 12} y={421} at="start" size={25} bold tone="hot">{t("6.8%", "6,8 %")}</T>
        <T x={x0 + w * r} y={462} size={22} bold>{t("80% required", "80 % exigés")}</T>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ slide 4 */

function Spike({ lang }: P) {
  const t = pick(lang);
  return (
    <g>
      <line x1={30} x2={620} y1={400} y2={400} stroke="var(--ink)" strokeWidth={3} />
      <path d="M30 370 H190 C215 370 220 120 250 110 C290 100 310 340 400 362 H620" fill="none" stroke="var(--dot)" strokeWidth={7} pathLength={1} className="draw slow" />
      <path d="M30 360 H190 C215 360 220 170 270 150 C330 128 480 122 620 120" fill="none" stroke="var(--ink)" strokeWidth={7} pathLength={1} className="draw slow" style={wait(1.1)} />
      <T x={560} y={342} size={30} bold delay={0.9}>{t("a spike", "un pic")}</T>
      <T x={540} y={100} size={30} bold delay={2}>{t("a climate", "un climat")}</T>
      <T x={620} y={434} at="end" tone="soft">{t("time", "temps")}</T>
    </g>
  );
}

function Conditions({ lang }: P) {
  const t = pick(lang);
  const rows: [string, string, boolean][] = [
    [t("Level", "Niveau"), t("+0.49, threshold 0.17", "+0,49, seuil 0,17"), true],
    [t("Breadth", "Étendue"), t("5 of 8, then 5 of 9", "5 sur 8, puis 5 sur 9"), true],
    [t("Duration", "Durée"), t("one year, barely", "un an, tout juste"), true],
    [t("Robustness", "Robustesse"), t("6.8%, for 80%", "6,8 %, pour 80 %"), false],
  ];
  return (
    <g>
      {rows.map(([a, b, ok], k) => {
        const y = 12 + k * 94;
        return (
          <g key={k} className="fade" style={wait(0.2 + k * 0.5)}>
            <rect x={14} y={y} width={612} height={80} rx={16} fill={ok ? "var(--faint)" : "none"} stroke={ok ? "none" : "var(--ink)"} strokeWidth={4} strokeDasharray="10 8" />
            {ok ? <Yes x={58} y={y + 41} /> : <No x={58} y={y + 40} />}
            <T x={100} y={y + 51} at="start" size={32} bold>{a}</T>
            <T x={606} y={y + 50} at="end" size={26}>{b}</T>
          </g>
        );
      })}
      <T x={W / 2} y={434} size={31} bold delay={2.4}>{t("3 of 4: the shift is not established", "3 sur 4 : la bascule n'est pas établie")}</T>
    </g>
  );
}

function Elsewhere({ lang }: P) {
  const t = pick(lang), X = (y: number) => 20 + ((y - 1995) / 30) * 600;
  const rows: { name: string; from: number; to: number; marks: [number, number][]; say: string }[] = [
    { name: t("Commons", "Communes"), from: 1995, to: 2020, marks: [], say: t("nothing abnormal", "rien d'anormal") },
    { name: t("Congress", "Congrès"), from: 2002, to: 2019.5, marks: [[2013, 2013.5]], say: t("one isolated half-year, 2013", "un seul, isolé, en 2013") },
    { name: t("Assembly", "Assemblée"), from: 2015, to: 2024.5, marks: [[2022.5, 2023.5]], say: t("a fragile episode", "un épisode fragile") },
  ];
  return (
    <g>
      <g className="fade" style={wait(2)}>
        <rect x={X(2022)} y={36} width={X(2024.5) - X(2022)} height={346} rx={8} fill="none" stroke="var(--ink)" strokeWidth={3} strokeDasharray="8 7" />
        <T x={620} y={24} at="end" size={21} bold>{t("2022 to 2024: no comparison", "2022 à 2024 : pas de comparaison")}</T>
      </g>
      {rows.map((r, k) => {
        const y = 52 + k * 92;
        return (
          <g key={k}>
            <T x={20} y={y + 22} at="start" size={25} bold>{r.name}</T>
            <T x={186} y={y + 22} at="start" size={22}>{r.say}</T>
            <rect x={X(r.from)} y={y + 36} width={X(r.to) - X(r.from)} height={30} rx={7} fill="var(--dot)" className="grow" style={wait(0.2 + k * 0.4)} />
            {r.marks.map(([a, b]) => <rect key={a} x={X(a)} y={y + 30} width={Math.max(12, X(b) - X(a))} height={42} rx={5} fill="var(--hot)" className="pop" style={wait(1 + k * 0.4)} />)}
          </g>
        );
      })}
      <T x={20} y={352} at="start" size={25} bold>{t("Senate", "Sénat")}</T>
      <T x={186} y={352} at="start" size={22}>{t("not testable", "non testable")}</T>
      <line x1={20} x2={620} y1={396} y2={396} stroke="var(--ink)" strokeWidth={3} />
      {[1995, 2005, 2015, 2025].map((y) => <T key={y} x={X(y)} y={426} at={y === 1995 ? "start" : y === 2025 ? "end" : "middle"} size={21}>{y}</T>)}
    </g>
  );
}

function Headline({ lang }: P) {
  const t = pick(lang);
  const rows: [string, string, "y" | "n" | "m"][] = [
    [t("Level", "Niveau"), t("yes, H2 2022 to H1 2024", "oui, S2 2022 à S1 2024"), "y"],
    [t("Breadth", "Étendue"), t("yes for two half-years, then no", "oui, deux semestres, puis non"), "y"],
    [t("Duration", "Durée"), t("yes, barely", "oui, tout juste"), "y"],
    [t("Robustness", "Robustesse"), t("no", "non"), "n"],
    [t("Nature: is it anger?", "Nature : est-ce de la colère ?"), t("not verified", "non vérifié"), "m"],
  ];
  return (
    <g>
      <rect x={14} y={4} width={612} height={142} rx={8} fill="var(--ink)" />
      <T x={W / 2} y={36} size={20} tone="bg">{t("Tomorrow's front page?", "La une de demain ?")}</T>
      <T x={W / 2} y={90} size={46} bold tone="bg">{t("An angry Assembly", "L'Assemblée en colère")}</T>
      <g className="stamp" style={wait(3)}>
        <rect x={330} y={116} width={288} height={52} rx={8} fill="var(--bg)" stroke="var(--ink)" strokeWidth={4} transform="rotate(-4 474 142)" />
        <text x={474} y={152} fontSize={29} fontWeight={800} textAnchor="middle" fill="var(--ink)" transform="rotate(-4 474 142)">{t("not justified", "non justifié")}</text>
      </g>
      {rows.map(([a, b, c], k) => {
        const y = 222 + k * 55;
        return (
          <g key={k} className="fade" style={wait(0.3 + k * 0.5)}>
            {c === "y" ? <Yes x={34} y={y - 8} /> : c === "n" ? <No x={34} y={y - 8} /> : <Maybe x={34} y={y - 8} />}
            <T x={68} y={y} at="start" size={25} bold>{a}</T>
            <T x={626} y={y} at="end" size={24}>{b}</T>
          </g>
        );
      })}
    </g>
  );
}

function Limits({ lang }: P) {
  const t = pick(lang);
  const read = [t("anger?", "colère ?"), t("fear?", "peur ?"), t("gravity?", "gravité ?")];
  const power: [string, number][] = [[t("5% of texts", "5 % des textes"), 13], [t("10% of texts", "10 % des textes"), 65], [t("15% of texts", "15 % des textes"), 92]];
  return (
    <g>
      <T x={20} y={34} at="start" size={26} bold>{t("The same index can mean", "Le même indice peut vouloir dire")}</T>
      {read.map((a, k) => (
        <g key={k} className="fade" style={wait(0.3 + k * 0.4)}>
          <rect x={20 + k * 204} y={56} width={192} height={86} rx={14} fill="var(--faint)" />
          <T x={116 + k * 204} y={109} size={27} bold>{a}</T>
        </g>
      ))}
      <T x={20} y={216} at="start" size={26} bold delay={1.5}>{t("A rise added on purpose: is it detected?", "Une hausse ajoutée exprès : détectée ?")}</T>
      {power.map(([a, v], k) => {
        const y = 240 + k * 70;
        return (
          <g key={k} className="fade" style={wait(1.7 + k * 0.3)}>
            <T x={20} y={y + 34} at="start" size={24}>{a}</T>
            <rect x={206} y={y + 6} width={310} height={40} rx={8} fill="var(--faint)" />
            <rect x={206} y={y + 6} width={310 * (v / 100)} height={40} rx={8} fill="var(--hot)" className="grow" style={wait(1.9 + k * 0.3)} />
            <T x={622} y={y + 36} at="end" size={30} bold>{t(`${v}%`, `${v} %`)}</T>
          </g>
        );
      })}
      <T x={20} y={468} at="start" size={21}>{t("During one year, share of trials where the rule fires", "Pendant un an, part des essais où la règle se déclenche")}</T>
    </g>
  );
}

const DRAW: Record<View, (p: P) => React.ReactNode> = {
  opening: Opening, fever: Fever, stakes: Stakes, question: Question, material: Material,
  overview: Overview, estimate: Estimate, measure: Measure, levelbreadth: LevelBreadth, duration: Duration,
  numbers: KeyNumbers, scores: Scores, level: () => null, map: () => null, tests: Tests,
  spike: Spike, conditions: Conditions, elsewhere: Elsewhere, headline: Headline, limits: Limits,
};

export function Visual({ view, lang }: { view: View; lang: Lang }) {
  const fig2 = view === "level" || view === "map";
  const Drawing = DRAW[view];
  return (
    <svg key={fig2 ? "figure2" : view} className="visual" viewBox={`0 0 ${W} ${H}`} data-view={view} aria-hidden>
      {fig2 ? <Figure2 lang={lang} stage={view === "level" ? 1 : 2} /> : <Drawing lang={lang} />}
    </svg>
  );
}
