# Parliament is heating up. On which topics?

Four-slide animated pitch for Hi!ckathon #7 (AI & Democracy), task 1 and task 2, track 1.
English first, French with the **L** key, the top-right switch, or `?lang=fr`.

Pitch animé en quatre diapositives. Anglais par défaut, français avec la touche **L** ou `?lang=fr`.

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

On a phone, tap or swipe. `#/3` opens slide 3, `#/3.2` opens it at its second bullet.

## Replace the simulated figures / Remplacer les chiffres simulés

Everything is in **`src/data/pitch.ts`**.

1. In the texts, `{{0.186}}` is simulated and shown with a `*`. Write the real value without braces.
2. At the bottom of the file, replace `topics` and `models` with your numbers.
3. Set `figuresAreSimulated` to `false`. The footnote disappears.

The 27% to 40% figure is real (opening ceremony). The views labelled "Illustration of the method"
(valence, scores, expected, excess) are drawn from random numbers and are not results.

## Deploy / Déployer

Vercel: import the folder. GitHub Pages: `NEXT_PUBLIC_BASE_PATH=/repo-name npm run build`, publish `out/` with an empty `out/.nojekyll`.

## Files / Fichiers

```
src/data/pitch.ts             all texts (en, fr) and figures
src/components/Pitch.tsx      navigation, bullets, language
src/components/Chamber.tsx    animation of the 560 seats
src/components/formations.ts  where the seats stand for each bullet
src/app/globals.css           colours and type
```
