# When does anger become a climate?

Team 5, Hi!ckathon #7 (AI & Democracy). Four-slide animated pitch, English first, French with **L** or `?lang=fr`.

**Question.** How can we spot the moment when anger stops being tied to a topic and becomes a lasting political climate?

**Problématique.** Comment repérer le moment où la colère cesse d'être attachée à un sujet pour devenir un climat politique durable ?

## Run / Lancer

```bash
npm install
npm run dev                    # edit / modifier   http://localhost:3000
npm run build && npm start     # present / présenter (no internet needed / sans internet)
```

## Present / Présenter

| Key / Touche | Action |
|---|---|
| → Space Enter Page down, click / clic | next bullet, then next slide / puce puis diapo suivante |
| ← Backspace Page up | back / retour |
| ↓ ↑ | next, previous slide / diapo suivante, précédente |
| Home, End | first, last slide / première, dernière diapo |
| F, F5, or the button / ou le bouton | full screen / plein écran |
| L | English / Français |

On a phone, tap or swipe. `#/3` opens slide 3, `#/3.3` opens the map of themes by half-year: point at a cell to read it.

## Content / Contenu

Every result comes from the Team 5 paper and White Book (team report, 29 November 2026, 14:20). Nothing is simulated.
Figures 1 and 2 were read from the vector PDF. If the paper changes, update:

1. **`src/data/figures.ts`**: the numbers behind the charts.
2. **`src/data/pitch.ts`**: the texts, in both languages.

The drawings of slides 1 and 2 (stakes, question, estimate, measure, level and breadth, duration) and the openings of slides 1 and 4 explain the method and carry no data.
The paper measures a lexical signal close to anger: never write that anger itself was measured.

## Files / Fichiers

```
src/data/pitch.ts             texts (en, fr) and sources
src/data/figures.ts           numbers behind the charts
src/components/Pitch.tsx      navigation, bullets, language, full screen
src/components/Visual.tsx     one explanatory drawing per bullet
src/app/globals.css           colours, type, responsive layouts
```

Built for the Hi! PARIS Hi!ckathon #7. Official repository: TO ADD (the student guide asks for this mention).
