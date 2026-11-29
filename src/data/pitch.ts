/**
 * THE ONLY FILE TO EDIT · LE SEUL FICHIER À MODIFIER
 *
 * Every text exists in English (`en`, shown first) and French (`fr`).
 * Chaque texte existe en anglais (`en`, affiché par défaut) et en français (`fr`).
 *
 * {{value}} marks a SIMULATED figure. It is displayed with a * and the slide carries a footnote.
 * Replace {{0.186}} with the real figure, without braces: the * and the footnote vanish on their own.
 * {{valeur}} signale un chiffre SIMULÉ : affiché avec un * et une note en bas de diapo.
 * Écrivez le vrai chiffre sans accolades : l'étoile et la note disparaissent toutes seules.
 *
 * Text in **double asterisks** is bold. Keep each bullet under about 25 words.
 *
 * What each slide should take from your documents / D'où viendra chaque diapo :
 *   1  scientific paper, section I (problem statement)
 *   2  scientific paper, section III (pre-processing, model, frugality, robustness, fairness)
 *   3  scientific paper, section IV (findings, quantitative evidence)
 *   4  White Book, section II (societal value, use case, key takeaway) and section IV (limits)
 *
 * The animation beside the text follows the bullets by `view`: keep that field when you rewrite a bullet.
 */
export type Lang = "en" | "fr";
export type Text = Record<Lang, string>;

export type View =
  | "chamber" // the hemicycle
  | "register" // 27 % then 40 % of the seats light up
  | "valence" // seats coloured by valence
  | "topics" // ten sectors
  | "parliaments" // five sectors
  | "table" // tidy rows
  | "scores" // histogram of predicted scores
  | "expected" // observed against expected
  | "excess" // what remains once the expected part is removed
  | "errors" // model errors
  | "level" // average level by topic
  | "trend" // yearly trend by topic
  | "intervals" // trend with confidence intervals
  | "rising"; // hemicycle with the rising topics pulled out

export type Slide = { label: Text; title: Text; opening: View; bullets: { view: View; text: Text }[] };

/** Team name, shown on the first and last slides. */
export const team: Text = { en: "Team 5, Hi!ckathon #7", fr: "Équipe 5, Hi!ckathon #7" };

export const slides: Slide[] = [
  {
    label: { en: "What we had to do", fr: "Ce que nous avions à faire" },
    title: { en: "Parliament is heating up. On which topics?", fr: "Le Parlement s'échauffe. Sur quels sujets ?" },
    opening: "chamber",
    bullets: [
      {
        // Real figure: opening ceremony, Y. Algan (La fièvre parlementaire, Algan, Subtil & Renault, 2025)
        view: "register",
        text: {
          en: "**The issue.** Speeches in an emotional register went from 27% to 40% in the French National Assembly, from the 2007 to the 2022 legislature (Algan, Subtil & Renault, 2025).",
          fr: "**Le constat.** À l'Assemblée nationale, les discours au registre émotionnel passent de 27 % à 40 %, de la législature 2007 à celle de 2022 (Algan, Subtil et Renault, 2025).",
        },
      },
      {
        view: "valence",
        text: {
          en: "**Task 1.** Predict the emotionality of each speech: its valence, negative to positive, and its arousal, calm to intense.",
          fr: "**Tâche 1.** Prédire l'émotion de chaque discours : sa valence, de négative à positive, et son intensité, de calme à vive.",
        },
      },
      {
        view: "topics",
        text: {
          en: "**Task 2.** Find the topics, among ten, where emotionality rises beyond what the topic alone explains.",
          fr: "**Tâche 2.** Trouver, parmi dix thèmes, ceux où l'émotion augmente au-delà de ce que le thème explique à lui seul.",
        },
      },
      {
        view: "parliaments",
        text: {
          en: "**The material.** Speeches from five countries, with 300+ measures each, and the Vox Populi dataset.",
          fr: "**La matière.** Des discours de cinq pays, décrits par plus de 300 mesures, et le jeu de données Vox Populi.",
        },
      },
    ],
  },
  {
    label: { en: "What we did", fr: "Ce que nous avons fait" },
    title: { en: "Remove what the topic explains. Keep what is left.", fr: "Retirer ce que le thème explique. Garder le reste." },
    opening: "chamber",
    bullets: [
      {
        view: "table",
        text: {
          en: "**Prepare.** {{120,000}} speeches cleaned, {{85}} measures kept, texts encoded with a multilingual language model.",
          fr: "**Préparer.** {{120 000}} discours nettoyés, {{85}} mesures gardées, textes encodés par un modèle de langue multilingue.",
        },
      },
      {
        view: "scores",
        text: {
          en: "**Predict.** {{LightGBM}} for valence and arousal, cross-validated so that no speaker appears on both sides.",
          fr: "**Prédire.** {{LightGBM}} pour la valence et l'intensité, en validation croisée, sans orateur commun aux deux côtés.",
        },
      },
      {
        view: "expected",
        text: {
          en: "**Expect.** For each speech, the emotion its topic, parliament and speaker would normally carry.",
          fr: "**Attendre.** Pour chaque discours, l'émotion normale compte tenu du thème, du parlement et de l'orateur.",
        },
      },
      {
        view: "excess",
        text: {
          en: "**Subtract.** Observed minus expected gives the excess, which we follow year by year.",
          fr: "**Soustraire.** Observé moins attendu donne l'excès, que nous suivons année par année.",
        },
      },
    ],
  },
  {
    label: { en: "What the results show", fr: "Ce que montrent les résultats" },
    title: { en: "{{Three topics heat up. The loudest does not.}}", fr: "{{Trois thèmes s'échauffent. Le plus vif, non.}}" },
    opening: "excess",
    bullets: [
      {
        view: "errors",
        text: {
          en: "**The measure.** RMSE of {{0.186}} on valence, {{42%}} below predicting the mean. It rises to {{0.203}} on unseen years.",
          fr: "**La mesure.** RMSE de {{0,186}} sur la valence, {{42 %}} sous la simple moyenne. Elle monte à {{0,203}} sur des années jamais vues.",
        },
      },
      {
        view: "level",
        text: {
          en: "**The level.** {{Security and justice}} carries the most emotion: {{0.67}} on a scale from 0 to 1.",
          fr: "**Le niveau.** {{Sécurité et justice}} porte le plus d'émotion : {{0,67}} sur une échelle de 0 à 1.",
        },
      },
      {
        view: "trend",
        text: {
          en: "**The trend.** {{Immigration, climate and institutions}} rise {{three}} times faster than any other topic. {{Security stays flat.}}",
          fr: "**La tendance.** {{Immigration, climat et institutions}} montent {{trois}} fois plus vite que les autres. {{La sécurité reste stable.}}",
        },
      },
      {
        view: "intervals",
        text: {
          en: "**The solidity.** {{All three}} intervals exclude zero, and the rise appears in {{all five}} parliaments. {{Two}} other topics rise slightly, {{three}} cool down.",
          fr: "**La solidité.** Les {{trois}} intervalles excluent zéro et la hausse se voit dans les {{cinq}} parlements. {{Deux}} autres thèmes montent un peu, {{trois}} refroidissent.",
        },
      },
    ],
  },
  {
    label: { en: "What to conclude", fr: "Ce qu'il faut en conclure" },
    title: { en: "Watch what changes, not what is loud.", fr: "Regarder ce qui change, pas ce qui fait du bruit." },
    opening: "chamber",
    bullets: [
      {
        view: "rising",
        text: {
          en: "**The answer.** Emotion rises on {{immigration, climate and institutions}}, beyond what these topics explain.",
          fr: "**La réponse.** L'émotion monte sur {{l'immigration, le climat et les institutions}}, à thème égal.",
        },
      },
      {
        view: "rising",
        text: {
          en: "**The public.** Citizens heat up on {{the first two}} as well, but not on {{institutions}}: there, the heat stays in the chamber.",
          fr: "**Le public.** Les citoyens s'échauffent aussi sur {{les deux premiers}}, mais pas sur {{les institutions}} : là, la tension reste dans l'hémicycle.",
        },
      },
      {
        view: "rising",
        text: {
          en: "**The use.** A yearly barometer by topic, for newsrooms, researchers and parliaments ahead of the 2027 elections.",
          fr: "**L'usage.** Un baromètre annuel par thème, pour les rédactions, les chercheurs et les parlements avant les élections de 2027.",
        },
      },
      {
        view: "rising",
        text: {
          en: "**The limits.** A rise shows where to look, not why. Model errors carry over, and five democracies are not the world.",
          fr: "**Les limites.** Une hausse dit où regarder, pas pourquoi. Les erreurs du modèle se transmettent, et cinq pays ne sont pas le monde.",
        },
      },
    ],
  },
];

/* ------------------------------------------------------------------ figures behind the animation */

/** Set to false once every number below is real. / Passer à false quand tous les nombres ci-dessous sont réels. */
export const figuresAreSimulated = true;

/**
 * The ten target themes. level: average emotionality, 0 to 1. trend, low, high: yearly change of the
 * excess and its 95% interval, in thousandths. Any order: the charts sort themselves, and the topics
 * flagged `rising` are highlighted.
 */
export const topics: { name: Text; level: number; trend: number; low: number; high: number; rising?: boolean }[] = [
  { name: { en: "Immigration", fr: "Immigration" }, level: 0.53, trend: 11.8, low: 11.0, high: 12.6, rising: true },
  { name: { en: "Climate", fr: "Climat" }, level: 0.41, trend: 9.2, low: 8.5, high: 9.9, rising: true },
  { name: { en: "Institutions", fr: "Institutions" }, level: 0.39, trend: 7.4, low: 6.3, high: 8.4, rising: true },
  { name: { en: "Health", fr: "Santé" }, level: 0.46, trend: 2.3, low: 1.4, high: 3.2 },
  { name: { en: "Europe", fr: "Europe" }, level: 0.43, trend: 2.2, low: 1.5, high: 2.9 },
  { name: { en: "Education", fr: "Éducation" }, level: 0.36, trend: 0.5, low: -0.3, high: 1.4 },
  { name: { en: "Security and justice", fr: "Sécurité et justice" }, level: 0.67, trend: 0, low: -0.7, high: 0.6 },
  { name: { en: "Economy", fr: "Économie" }, level: 0.34, trend: -1.4, low: -2.1, high: -0.7 },
  { name: { en: "Social protection", fr: "Protection sociale" }, level: 0.41, trend: -2.4, low: -3.1, high: -1.7 },
  { name: { en: "Agriculture", fr: "Agriculture" }, level: 0.3, trend: -3.4, low: -4.3, high: -2.5 },
];

/** Validation error of each model, from the simplest to ours (lower is better). */
export const models: { name: Text; error: number }[] = [
  { name: { en: "Predicting the mean", fr: "Prédire la moyenne" }, error: 0.318 },
  { name: { en: "Linear regression", fr: "Régression linéaire" }, error: 0.247 },
  { name: { en: "Our model", fr: "Notre modèle" }, error: 0.186 },
];

export const parliaments: Text[] = [
  { en: "France", fr: "France" },
  { en: "United States", fr: "États-Unis" },
  { en: "United Kingdom", fr: "Royaume-Uni" },
  { en: "Italy", fr: "Italie" },
  { en: "Germany", fr: "Allemagne" },
];

/** Interface words. */
export const ui = {
  start: { en: "Press → or click to begin", fr: "Appuyez sur → ou cliquez pour commencer" } as Text,
  tap: { en: "Tap to begin", fr: "Touchez pour commencer" } as Text,
  enterFull: { en: "Full screen", fr: "Plein écran" } as Text,
  exitFull: { en: "Exit full screen", fr: "Quitter le plein écran" } as Text,
  simulated: { en: "* Simulated figures, to be replaced by our results", fr: "* Chiffres simulés, à remplacer par nos résultats" } as Text,
  illustration: { en: "Illustration of the method, not a result", fr: "Illustration de la méthode, pas un résultat" } as Text,
  negative: { en: "negative", fr: "négatif" } as Text,
  positive: { en: "positive", fr: "positif" } as Text,
  calm: { en: "calm", fr: "calme" } as Text,
  intense: { en: "intense", fr: "intense" } as Text,
  expected: { en: "expected emotion", fr: "émotion attendue" } as Text,
  observed: { en: "observed emotion", fr: "émotion observée" } as Text,
  above: { en: "more than expected", fr: "plus que prévu" } as Text,
  below: { en: "less than expected", fr: "moins que prévu" } as Text,
  errorAxis: { en: "Validation error on valence (RMSE), lower is better", fr: "Erreur de validation sur la valence (RMSE), plus bas est mieux" } as Text,
  levelAxis: { en: "Average emotionality, 0 to 1", fr: "Émotion moyenne, de 0 à 1" } as Text,
  trendAxis: { en: "Change in excess emotion per year, in thousandths", fr: "Évolution annuelle de l'excès d'émotion, en millièmes" } as Text,
};
