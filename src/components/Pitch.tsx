"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Chamber } from "@/components/Chamber";
import { figuresAreSimulated, slides, team, ui, type Lang, type View } from "@/data/pitch";

/** The room warms up from one slide to the next. */
const MOODS = [
  { name: "night", palette: { dot: "#7f90e0", hot: "#ff5c82", cool: "#8ff0e0" } },
  { name: "ice", palette: { dot: "#4456b0", hot: "#d8123f", cool: "#0f8f86" } },
  { name: "blush", palette: { dot: "#7a80b4", hot: "#d8123f", cool: "#0f8f86" } },
  { name: "red", palette: { dot: "#f0839b", hot: "#ffffff", cool: "#ffd5de" } },
];
const CHARTS: View[] = ["errors", "level", "trend", "intervals", "rising", "topics"];

/* Full screen. Phones that do not allow it (iPhone) simply do not get the button. */
const onFullChange = (cb: () => void) => { document.addEventListener("fullscreenchange", cb); return () => document.removeEventListener("fullscreenchange", cb); };
const toggleFull = () => {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
};
const never = () => () => {};

/** **bold** and {{simulated}} */
function Rich({ text }: { text: string }) {
  // French typography: no line break before % : ; ? !
  return text.replace(/ ([%:;?!])/g, "\u00a0$1").split(/(\*\*.+?\*\*|\{\{.+?\}\})/g).map((p, i) =>
    p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith("{{") ? <span key={i}>{p.slice(2, -2)}<sup>*</sup></span> : p,
  );
}

export function Pitch() {
  const [{ s, b }, setPos] = useState({ s: 0, b: 0 });
  const [lang, setLang] = useState<Lang>("en");
  const [idle, setIdle] = useState(false);
  const [moved, setMoved] = useState(false);
  const full = useSyncExternalStore(onFullChange, () => !!document.fullscreenElement, () => false);
  const canFull = useSyncExternalStore(never, () => !!document.fullscreenEnabled, () => false);
  const text = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[s];
  const mood = MOODS[s % MOODS.length];
  const view = b === 0 ? slide.opening : slide.bullets[b - 1].view;

  const next = useCallback(() => { setMoved(true); setPos((p) => (p.b < slides[p.s].bullets.length ? { ...p, b: p.b + 1 } : p.s < slides.length - 1 ? { s: p.s + 1, b: 0 } : p)); }, []);
  const prev = useCallback(() => setPos((p) => (p.b > 0 ? { ...p, b: p.b - 1 } : p.s > 0 ? { s: p.s - 1, b: slides[p.s - 1].bullets.length } : p)), []);
  const jump = useCallback((d: number) => { setMoved(true); setPos((p) => ({ s: Math.max(0, Math.min(slides.length - 1, p.s + d)), b: 0 })); }, []);

  // Address: #/3 opens slide 3, ?lang=fr opens in French
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#\/?(\d+)(?:\.(\d+))?/);
      const i = m ? Math.max(0, Math.min(slides.length - 1, Number(m[1]) - 1)) : 0;
      if (new URLSearchParams(window.location.search).get("lang") === "fr") setLang("fr");
      setPos({ s: i, b: Math.min(slides[i].bullets.length, Number(m?.[2] ?? 0)) });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => { if (moved) window.history.replaceState(null, "", `#/${s + 1}${b ? `.${b}` : ""}`); }, [s, b, moved]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const onButton = (e.target as HTMLElement).closest("button");
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "ArrowRight" || k === "PageDown" || ((k === " " || k === "Enter") && !onButton)) { e.preventDefault(); if (k === " " && e.shiftKey) prev(); else next(); }
      else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { e.preventDefault(); prev(); }
      else if (k === "ArrowDown") { e.preventDefault(); jump(1); }
      else if (k === "ArrowUp") { e.preventDefault(); jump(-1); }
      else if (k === "Home") setPos({ s: 0, b: 0 });
      else if (k === "End") setPos({ s: slides.length - 1, b: 0 });
      else if (k === "l") setLang((l) => (l === "en" ? "fr" : "en"));
      else if (k === "f" || k === "F5") {
        e.preventDefault();
        toggleFull();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump, next, prev]);

  // The pointer and the language switch fade when the mouse rests
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), 2500); };
    wake();
    window.addEventListener("mousemove", wake);
    window.addEventListener("touchstart", wake);
    window.addEventListener("keydown", wake);
    return () => { clearTimeout(t); window.removeEventListener("mousemove", wake); window.removeEventListener("touchstart", wake); window.removeEventListener("keydown", wake); };
  }, []);

  // On small screens the text column scrolls: the current bullet is always brought into view
  useEffect(() => {
    const el = text.current;
    if (!el) return;
    const follow = () => {
      const now = el.querySelector<HTMLElement>("li.now");
      el.scrollTop = now ? Math.max(0, now.offsetTop + now.offsetHeight - el.clientHeight + 14) : 0;
      edge();
    };
    const edge = () => { el.dataset.scrolled = String(el.scrollTop > 2); };
    el.addEventListener("scroll", edge, { passive: true });
    follow();
    const ro = new ResizeObserver(follow);
    ro.observe(el);
    return () => { ro.disconnect(); el.removeEventListener("scroll", edge); };
  }, [s, b, lang]);

  const shown = [slide.title[lang], ...slide.bullets.slice(0, b).map((x) => x.text[lang])].join(" ");
  const simulated = shown.includes("{{") || (figuresAreSimulated && CHARTS.includes(view));

  return (
    <main
      className={`stage mood-${mood.name} ${idle ? "idle" : ""} ${full ? "full" : ""}`}
      onClick={(e) => { if (!(e.target as HTMLElement).closest("button") && !window.getSelection()?.toString()) next(); }}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const a = touch.current, c = e.changedTouches[0];
        if (!a || Math.abs(c.clientX - a.x) < 50 || Math.abs(c.clientX - a.x) < Math.abs(c.clientY - a.y)) return;
        if (c.clientX < a.x) next(); else prev();
      }}
    >
      <Chamber view={view} palette={mood.palette} lang={lang} />
      <section key={s} ref={text} className="text" aria-label={`${s + 1} / ${slides.length}`}>
        <h1 className={`title title-${s + 1}`}><Rich text={slide.title[lang]} /></h1>
        <h2 className="label">{slide.label[lang]}</h2>
        <ul>
          {slide.bullets.map((x, i) => (
            <li key={i} className={i < b ? (i === b - 1 ? "on now" : "on") : ""} aria-hidden={i >= b}><span><Rich text={x.text[lang]} /></span></li>
          ))}
        </ul>
      </section>
      <footer>
        {(s === 0 || s === slides.length - 1) && <p className="team">{team[lang]}</p>}
        {s === 0 && b === 0 && !moved && <p className="hint"><span className="with-mouse">{ui.start[lang]}</span><span className="with-touch">{ui.tap[lang]}</span></p>}
        {simulated && <p>{ui.simulated[lang]}</p>}
      </footer>
      <div className="tools">
        <div role="group" aria-label="Language / Langue">
          {(["en", "fr"] as const).map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onMouseDown={(e) => e.preventDefault()} onClick={() => setLang(l)}>{l === "en" ? "English" : "Français"}</button>
          ))}
        </div>
        {canFull && (
          <button type="button" className="full-button" aria-label={(full ? ui.exitFull : ui.enterFull)[lang]} title={`${(full ? ui.exitFull : ui.enterFull)[lang]} (F)`} onMouseDown={(e) => e.preventDefault()} onClick={toggleFull}>
            <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d={full ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} />
            </svg>
            <span>{(full ? ui.exitFull : ui.enterFull)[lang]}</span>
          </button>
        )}
      </div>
    </main>
  );
}
