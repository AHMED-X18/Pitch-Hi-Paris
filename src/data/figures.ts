/**
 * THE NUMBERS BEHIND THE ANIMATION · LES NOMBRES DERRIÈRE L'ANIMATION
 * Source: Team 5 scientific paper (team report, 29 November 2026, 14:20). Figures 1 and 2 were read from the vector PDF.
 * If the paper changes, change these values too.
 */
import type { Text } from "@/data/pitch";

const name = (en: string, fr: string): Text => ({ en, fr });

/** Figure 2, columns: half-years of the National Assembly, first half of 2015 to first half of 2024. */
export const firstYear = 2015;
export const halfYears = 19;

/** Figure 2, C(t): level common to the themes, in points of %. null: half-year not assessable. */
export const level: (number | null)[] = [-0.09, -0.14, 0.01, 0.13, null, -0.08, -0.25, -0.12, -0.36, -0.4, 0.18, -0.08, 0.11, 0.05, null, 0.49, 0.47, 0.42, 0.47];
/** Figure 2, threshold: 95th percentile of the past values of C(t). null: not drawn (held from the previous half-year). */
export const threshold: (number | null)[] = [0.25, 0.25, 0.24, 0.22, null, 0.21, 0.22, 0.19, 0.18, 0.19, 0.2, 0.18, 0.18, 0.18, null, 0.17, null, 0.17, 0.3];

/** Episode kept by the rule: second half of 2022 and first half of 2023. */
export const episode = [15, 16];

/** Figure 2, grid. 1: theme above its past 90th percentile. 0: below. dot: not assessable. */
export const themes: { name: Text; full: Text; cells: string }[] = [
  { name: name("Economy, jobs", "Économie, emploi"), full: name("Economy and employment", "Économie et emploi"), cells: "0000.000000001.1010" },
  { name: name("Public finances", "Finances"), full: name("Public finances", "Finances publiques"), cells: "0010.000001000.0101" },
  { name: name("Pensions, welfare", "Retraites, social"), full: name("Pensions and welfare", "Retraites et social"), cells: "00.0.000000000.0000" },
  { name: name("Immigration", "Immigration"), full: name("Immigration and asylum", "Immigration et asile"), cells: "..................." },
  { name: name("Europe", "Europe"), full: name("Europe and sovereignty", "Europe et souveraineté"), cells: "1.0..00000.00...000" },
  { name: name("Climate, energy", "Climat, énergie"), full: name("Climate and energy", "Climat et énergie"), cells: "0.0..00000.000.0100" },
  { name: name("Health", "Santé"), full: name("Health and health crisis", "Santé et crise sanitaire"), cells: "0000.000001111.1000" },
  { name: name("Institutions", "Institutions"), full: name("Institutions and democracy", "Institutions et démocratie"), cells: "0000.000001000.1110" },
  { name: name("World, defence", "International"), full: name("International and defence", "International et défense"), cells: "0100..00...000.1111" },
  { name: name("Digital, AI", "Numérique, IA"), full: name("Digital, AI and information", "Numérique, IA et information"), cells: "..........0000.1111" },
];

/** Figure 1: intermediate leaderboard score (concordance, CCC), six milestones. null: not evaluated. */
export const valence: (number | null)[] = [0.27, 0.33, 0.48, 0.52, 0.54, 0.61];
export const arousal: (number | null)[] = [0.13, 0.33, 0.61, 0.66, 0.69, 0.75];

/** Table 1, resampling: share of the 500 resamplings that find a close start, and the share required. */
export const resamplings = { total: 500, found: 0.068, required: 0.8 };
