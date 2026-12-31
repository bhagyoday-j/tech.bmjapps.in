import {
  AYURVEDA_QUESTIONS,
  DOSHA_META,
  DOSHA_ORDER,
  Dosha,
  OptionKey,
  TOTAL_QUESTIONS,
  getOption,
} from "./ayurvedaQuestions";

export type AssessmentType = "prakriti" | "vikriti";

export type AnswerMap = Partial<Record<number, OptionKey>>;

export interface DoshaScore {
  dosha: Dosha;
  name: string;
  score: number;
  percentage: number;
}

export interface DoshaResult {
  totals: Record<Dosha, number>;
  percentages: Record<Dosha, number>;
  scores: DoshaScore[];
  completed: number;
  remaining: number;
  total: number;
  isComplete: boolean;
  /** Empty when incomplete or when all three are equal. */
  predominant: Dosha[];
  /** True when all three doshas have the same score and the form is complete. */
  isBalanced: boolean;
  /** Short headline for the result section. */
  headline: string;
  /** Human-readable interpretation. Empty while incomplete. */
  interpretation: string;
}

export const ASSESSMENT_TYPE_LABELS: Record<AssessmentType, string> = {
  prakriti: "Prakriti – Constitutional nature",
  vikriti: "Vikriti – Current symptom assessment",
};

const cap = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

export function scoreDoshas(answers: AnswerMap, assessmentType: AssessmentType): DoshaResult {
  const totals: Record<Dosha, number> = { vata: 0, pitta: 0, kapha: 0 };
  let completed = 0;

  for (const question of AYURVEDA_QUESTIONS) {
    const selected = answers[question.id];
    if (!selected) continue;
    const option = question.options.find((item) => item.key === selected);
    if (!option) continue;
    totals[option.dosha] += 1;
    completed += 1;
  }

  const percentages: Record<Dosha, number> = {
    vata: Math.round((totals.vata / TOTAL_QUESTIONS) * 100),
    pitta: Math.round((totals.pitta / TOTAL_QUESTIONS) * 100),
    kapha: Math.round((totals.kapha / TOTAL_QUESTIONS) * 100),
  };

  const scores: DoshaScore[] = DOSHA_ORDER.map((dosha) => ({
    dosha,
    name: DOSHA_META[dosha].name,
    score: totals[dosha],
    percentage: percentages[dosha],
  }));

  const isComplete = completed === TOTAL_QUESTIONS;
  let predominant: Dosha[] = [];
  let isBalanced = false;
  let headline = "Assessment in progress";
  let interpretation = "";

  if (isComplete) {
    const max = Math.max(totals.vata, totals.pitta, totals.kapha);
    const leaders = DOSHA_ORDER.filter((dosha) => totals[dosha] === max);
    isBalanced = leaders.length === 3;
    predominant = isBalanced ? [] : leaders;

    if (isBalanced) {
      headline = "Balanced questionnaire scores";
      interpretation =
        assessmentType === "vikriti"
          ? "The selected responses are distributed equally across Vata, Pitta and Kapha-related symptom responses. Further clinical assessment is required."
          : "The selected responses are distributed equally across Vata, Pitta and Kapha. This suggests a balanced constitutional tendency.";
    } else {
      const names = leaders.map((dosha) => cap(dosha)).join(" and ");
      headline = leaders.length === 2 ? `${names} co-predominant` : `${names} predominant`;
      if (assessmentType === "vikriti") {
        interpretation = `The highest number of selected responses corresponds to ${names}-related symptom responses. Further clinical assessment is required.`;
      } else if (leaders.length === 2) {
        interpretation = `The highest number of selected responses corresponds equally to ${names}. This suggests a possible ${leaders.map((d) => cap(d)).join("–")} constitutional tendency.`;
      } else {
        interpretation = `The highest number of selected responses corresponds to ${names}. This suggests a possible ${names} constitutional tendency.`;
      }
    }
  }

  return {
    totals,
    percentages,
    scores,
    completed,
    remaining: TOTAL_QUESTIONS - completed,
    total: TOTAL_QUESTIONS,
    isComplete,
    predominant,
    isBalanced,
    headline,
    interpretation,
  };
}

export interface ReportInput {
  patientName: string;
  age: string;
  gender: string;
  assessmentDate: string;
  assessmentType: AssessmentType;
  answers: AnswerMap;
  observations: string;
  result: DoshaResult;
}

export const ASSESSMENT_DISCLAIMER =
  "This questionnaire result is a preliminary screening indicator only. A questionnaire score alone cannot establish a confirmed Prakriti, Vikriti or disease diagnosis. Results must be interpreted by a qualified Ayurvedic practitioner.";

export function buildReport(input: ReportInput): string {
  const { patientName, age, gender, assessmentDate, assessmentType, answers, observations, result } = input;
  const lines: string[] = [];

  lines.push("AYURVEDIC AROGYA KUNDALI – PATIENT DOSHA ANALYSIS");
  lines.push("==================================================");
  lines.push("");
  lines.push("PATIENT INFORMATION");
  lines.push(`Name: ${patientName.trim() || "Not entered"}`);
  lines.push(`Age: ${age.trim() || "Not entered"}`);
  lines.push(`Gender: ${gender || "Not entered"}`);
  lines.push(`Assessment date: ${assessmentDate}`);
  lines.push(`Assessment type: ${ASSESSMENT_TYPE_LABELS[assessmentType]}`);
  lines.push(`Questions completed: ${result.completed} / ${result.total}`);
  lines.push("");
  lines.push("QUESTIONNAIRE RESPONSES");
  AYURVEDA_QUESTIONS.forEach((question) => {
    const selected = answers[question.id];
    const answerText = selected ? `${selected}. ${getOption(question, selected).text}` : "Not answered";
    lines.push(`Q${question.id}. ${question.topic}: ${answerText}`);
  });
  lines.push("");
  lines.push("DOSHA SCORES");
  lines.push(`Vata: ${result.totals.vata}/${result.total} – ${result.percentages.vata}%`);
  lines.push(`Pitta: ${result.totals.pitta}/${result.total} – ${result.percentages.pitta}%`);
  lines.push(`Kapha: ${result.totals.kapha}/${result.total} – ${result.percentages.kapha}%`);
  lines.push("");
  lines.push("PREDOMINANT QUESTIONNAIRE PATTERN");
  if (!result.isComplete) {
    lines.push(`Not determined – assessment incomplete (${result.remaining} question(s) remaining).`);
  } else {
    lines.push(result.headline);
    if (result.interpretation) lines.push(result.interpretation);
  }
  lines.push("");
  lines.push("ADDITIONAL OBSERVATIONS BY AYURVEDIC PRACTITIONER");
  lines.push(observations.trim() || "None recorded.");
  lines.push("");
  lines.push("DISCLAIMER");
  lines.push(ASSESSMENT_DISCLAIMER);
  lines.push("");
  lines.push("Generated by tech.bmjapps.in – Ayurvedic Arogya Kundali");

  return lines.join("\n");
}
