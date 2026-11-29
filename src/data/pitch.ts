/**
 * THE TEXTS · LES TEXTES. The numbers behind the charts are in figures.ts.
 *
 * Every text exists in English (`en`, shown first) and French (`fr`), and comes from the Team 5 paper and White Book
 * (version 6, 29 November 2026) unless its source says otherwise.
 * Text in **double asterisks** is bold. Aim for 25 words per bullet.
 * Each bullet has its own drawing (`view`, in components/Visual.tsx): keep that field when you rewrite a bullet.
 *
 * Wording rule: the paper measures a lexical signal CLOSE TO anger. Never write that anger itself was measured.
 */
export type Lang = "en" | "fr";
export type Text = Record<Lang, string>;

export type View =
  // slide 1
  | "opening" | "fever" | "stakes" | "question" | "material"
  // slide 2
  | "overview" | "estimate" | "measure" | "levelbreadth" | "duration"
  // slide 3: "level" and "map" are the two stages of figure 2
  | "numbers" | "scores" | "level" | "map" | "tests"
  // slide 4
  | "spike" | "conditions" | "elsewhere" | "headline" | "limits";

export type Slide = { label: Text; title: Text; opening: View; bullets: { view: View; text: Text; source?: Text }[] };

const paper = (section: string): Text => ({ en: `Team 5, scientific paper, ${section}`, fr: `Équipe 5, article scientifique, ${section}` });
const book: Text = { en: "Team 5, White Book", fr: "Équipe 5, White Book" };
const same = (t: string): Text => ({ en: t, fr: t });

/** Team name, shown on the first and last slides. */
export const team: Text = { en: "Team 5, Hi!ckathon #7", fr: "Équipe 5, Hi!ckathon #7" };

export const slides: Slide[] = [
  {
    label: { en: "What we had to do", fr: "Ce que nous avions à faire" },
    title: { en: "When does anger become a climate?", fr: "Quand la colère devient-elle un climat ?" },
    opening: "opening",
    bullets: [
      {
        view: "fever",
        source: same("Algan, Subtil & Renault, La fièvre parlementaire (2025)"),
        text: {
          en: "**The fever.** In the French National Assembly, emotional speeches went from 27% to 40% between the 2007 and 2022 legislatures.",
          fr: "**La fièvre.** À l'Assemblée nationale, les discours émotionnels passent de 27 % à 40 % entre les législatures 2007 et 2022.",
        },
      },
      {
        view: "stakes",
        text: {
          en: "**The stakes.** Do not confuse a serious topic, an intense moment and a lasting climate: before 2027, a wrong diagnosis distorts the debate.",
          fr: "**L'enjeu.** Ne pas confondre un sujet grave, un moment intense et un climat durable : avant 2027, un mauvais diagnostic fausse le débat.",
        },
      },
      {
        view: "question",
        text: {
          en: "**Our question.** How can we spot the moment anger stops being tied to a topic and becomes a lasting political climate?",
          fr: "**Notre question.** Comment repérer le moment où la colère cesse d'être attachée à un sujet pour devenir un climat politique durable ?",
        },
      },
      {
        view: "material",
        text: {
          en: "**Our material.** 372,812 speeches to score without a single label, from four chambers.",
          fr: "**Notre matière.** 372 812 discours à noter sans aucune étiquette, venus de quatre chambres.",
        },
      },
    ],
  },
  {
    label: { en: "What we did", fr: "Ce que nous avons fait" },
    // The pitch course asks for a solution in 14 or 15 words at most
    title: { en: "A public rule, judged on the past alone, then put to the test.", fr: "Une règle publique, jugée sur le passé, puis éprouvée." },
    opening: "overview",
    bullets: [
      {
        view: "estimate",
        source: paper("3.1"),
        text: {
          en: "**Step 1, estimate.** Word lists, rules, and a simple model trained on labels we make, weighted with leaderboard scores. No pretrained language model.",
          fr: "**Étape 1, estimer.** Lexiques, règles et modèle simple appris sur nos propres étiquettes, dosés grâce au classement. Aucun modèle de langue préentraîné.",
        },
      },
      {
        view: "measure",
        text: {
          en: "**Step 2, measure.** The share of words both negative and intense, in ten themes. An index close to anger: fear can raise it too.",
          fr: "**Étape 2, mesurer.** La part de mots négatifs et intenses, sur dix thèmes. Un indice proche de la colère : la peur l'élève aussi.",
        },
      },
      {
        view: "levelbreadth",
        text: {
          en: "**Level and breadth.** A half-year is abnormal if the common level beats 95% of its past and over half the themes beat 90% of theirs.",
          fr: "**Niveau et étendue.** Semestre anormal : le niveau commun dépasse 95 % de son passé, et plus de la moitié des thèmes 90 % du leur.",
        },
      },
      {
        view: "duration",
        text: {
          en: "**Duration, then tests.** Two abnormal half-years in a row open an episode. We then change texts, themes, measure and sitting days.",
          fr: "**Durée, puis tests.** Deux semestres anormaux de suite ouvrent un épisode. Puis on change textes, thèmes, mesure et jours de séance.",
        },
      },
    ],
  },
  {
    label: { en: "What the results show", fr: "Ce que montrent les résultats" },
    title: { en: "The signal spread for a year. The proof is fragile.", fr: "Le signal s'est diffusé un an. La preuve est fragile." },
    opening: "numbers",
    bullets: [
      {
        view: "scores",
        source: paper("4.1"),
        text: {
          en: "**Step 1.** Leaderboard score: 0.27 to 0.52 on valence, 0.13 to 0.66 on arousal, which depends heavily on exclamation marks.",
          fr: "**Étape 1.** Score au classement : 0,27 à 0,52 en valence, 0,13 à 0,66 en arousal, qui dépend beaucoup des points d'exclamation.",
        },
      },
      {
        view: "level",
        source: paper("4.2"),
        text: {
          en: "**2015 to 2021.** At the Assembly, none of the 13 assessable half-years exceeds the level threshold.",
          fr: "**2015 à 2021.** À l'Assemblée, aucun des 13 semestres évaluables ne dépasse le seuil de niveau.",
        },
      },
      {
        view: "map",
        source: paper("4.2"),
        text: {
          en: "**July 2022 to June 2023.** Level and breadth meet: 5 themes of 8, then 5 of 9. After that, 4 and 3. Health alone had lasted without spreading.",
          fr: "**Juillet 2022 à juin 2023.** Niveau et étendue réunis : 5 thèmes sur 8, puis 5 sur 9. Ensuite 4, puis 3. La Santé seule avait duré sans se généraliser.",
        },
      },
      {
        view: "tests",
        source: paper("4.2"),
        text: {
          en: "**Robustness.** Chance rarely produces this (1.0%). But it vanishes with texts of 50+ words, and only 6.8% of redraws find a close start.",
          fr: "**Robustesse.** Le hasard en produit peu (1,0 %). Mais il disparaît dès 50 mots, et 6,8 % des tirages retrouvent un début proche.",
        },
      },
    ],
  },
  {
    label: { en: "What to conclude", fr: "Ce qu'il faut en conclure" },
    title: { en: "A spike is not a climate. Make the proof public.", fr: "Un pic ne fait pas un climat. Rendons la preuve publique." },
    opening: "spike",
    bullets: [
      {
        view: "conditions",
        source: paper("IV"),
        text: {
          en: "**The answer.** A climate must be common, broad, lasting and robust. The first three hold for a year, not the fourth: the shift is not established.",
          fr: "**La réponse.** Un climat est commun, étendu, durable et robuste. Les trois premiers tiennent un an, pas le quatrième : bascule non établie.",
        },
      },
      {
        view: "elsewhere",
        source: paper("4.2"),
        text: {
          en: "**Elsewhere.** Commons (1995 to 2019): nothing abnormal. Congress (2002 to mid-2019): one isolated case, 2013. No comparison for 2022 to 2024.",
          fr: "**Ailleurs.** Communes (1995 à 2019) : rien d'anormal. Congrès (2002 à mi-2019) : un cas isolé, 2013. Aucune comparaison pour 2022 à 2024.",
        },
      },
      {
        view: "headline",
        source: book,
        text: {
          en: "**The use.** Before printing “An angry Assembly”, a newsroom publishes five answers. Today, the headline is not justified.",
          fr: "**L'usage.** Avant de titrer « L'Assemblée en colère », une rédaction publie cinq réponses. Aujourd'hui, le titre n'est pas justifié.",
        },
      },
      {
        view: "limits",
        source: paper("IV"),
        text: {
          en: "**The limits.** Exploratory: the index counts words, without proving anger. Small rises often escape it. Nothing on causes or AI.",
          fr: "**Les limites.** Exploratoire : l'indice compte des mots sans prouver la colère. Les petites hausses lui échappent. Rien sur les causes ou l'IA.",
        },
      },
    ],
  },
];

/** Interface words. */
export const ui = {
  start: { en: "Press → or click to begin", fr: "Appuyez sur → ou cliquez pour commencer" } as Text,
  tap: { en: "Tap to begin", fr: "Touchez pour commencer" } as Text,
  enterFull: { en: "Full screen", fr: "Plein écran" } as Text,
  exitFull: { en: "Exit full screen", fr: "Quitter le plein écran" } as Text,
};
