export type Dosha = "vata" | "pitta" | "kapha";

export type OptionKey = "A" | "B" | "C";

export interface QuestionOption {
  key: OptionKey;
  /** Text shown to the patient. Must never contain scoring labels. */
  text: string;
  /** Internal scoring mapping only. */
  dosha: Dosha;
}

export interface AyurvedaQuestion {
  id: number;
  topic: string;
  options: [QuestionOption, QuestionOption, QuestionOption];
}

export interface DoshaMeta {
  id: Dosha;
  name: string;
  element: string;
  accent: string;
}

export const DOSHA_META: Record<Dosha, DoshaMeta> = {
  vata: { id: "vata", name: "Vata", element: "Air + Space", accent: "#3f7f9f" },
  pitta: { id: "pitta", name: "Pitta", element: "Fire + Water", accent: "#c0512c" },
  kapha: { id: "kapha", name: "Kapha", element: "Earth + Water", accent: "#6f7f3a" },
};

export const DOSHA_ORDER: Dosha[] = ["vata", "pitta", "kapha"];

const opt = (key: OptionKey, text: string, dosha: Dosha): QuestionOption => ({ key, text, dosha });

export const AYURVEDA_QUESTIONS: AyurvedaQuestion[] = [
  {
    id: 1,
    topic: "Body structure",
    options: [opt("A", "Thin and lean", "vata"), opt("B", "Medium and muscular", "pitta"), opt("C", "Broad and heavy", "kapha")],
  },
  {
    id: 2,
    topic: "Body weight",
    options: [opt("A", "Difficult to gain weight", "vata"), opt("B", "Moderate and stable", "pitta"), opt("C", "Easy to gain weight", "kapha")],
  },
  {
    id: 3,
    topic: "Skin",
    options: [opt("A", "Dry and rough", "vata"), opt("B", "Warm and sensitive", "pitta"), opt("C", "Smooth and oily", "kapha")],
  },
  {
    id: 4,
    topic: "Hair",
    options: [opt("A", "Dry, rough or brittle", "vata"), opt("B", "Fine, thinning or early greying", "pitta"), opt("C", "Thick, dense and oily", "kapha")],
  },
  {
    id: 5,
    topic: "Eyes",
    options: [opt("A", "Small, dry or restless", "vata"), opt("B", "Sharp, penetrating gaze", "pitta"), opt("C", "Large, calm and moist", "kapha")],
  },
  {
    id: 6,
    topic: "Nose",
    options: [opt("A", "Thin or narrow", "vata"), opt("B", "Medium or pointed", "pitta"), opt("C", "Broad or rounded", "kapha")],
  },
  {
    id: 7,
    topic: "Lips",
    options: [opt("A", "Thin and dry", "vata"), opt("B", "Medium and reddish", "pitta"), opt("C", "Full and moist", "kapha")],
  },
  {
    id: 8,
    topic: "Teeth",
    options: [opt("A", "Irregular or prominent", "vata"), opt("B", "Medium-sized or sensitive", "pitta"), opt("C", "Strong and well-developed", "kapha")],
  },
  {
    id: 9,
    topic: "Nails",
    options: [opt("A", "Dry and brittle", "vata"), opt("B", "Soft and pinkish", "pitta"), opt("C", "Thick and smooth", "kapha")],
  },
  {
    id: 10,
    topic: "Body temperature",
    options: [opt("A", "Usually feels cold", "vata"), opt("B", "Usually feels hot", "pitta"), opt("C", "Usually feels cool and stable", "kapha")],
  },
  {
    id: 11,
    topic: "Sweating",
    options: [opt("A", "Very little sweating", "vata"), opt("B", "Heavy sweating", "pitta"), opt("C", "Moderate or clammy sweating", "kapha")],
  },
  {
    id: 12,
    topic: "Appetite",
    options: [opt("A", "Irregular appetite", "vata"), opt("B", "Very strong appetite", "pitta"), opt("C", "Low or moderate appetite", "kapha")],
  },
  {
    id: 13,
    topic: "Digestion",
    options: [
      opt("A", "Gas, bloating and variable digestion", "vata"),
      opt("B", "Fast digestion and acidity tendency", "pitta"),
      opt("C", "Slow digestion and heaviness", "kapha"),
    ],
  },
  {
    id: 14,
    topic: "Thirst",
    options: [opt("A", "Irregular thirst", "vata"), opt("B", "Frequent thirst", "pitta"), opt("C", "Less frequent thirst", "kapha")],
  },
  {
    id: 15,
    topic: "Bowel habits",
    options: [opt("A", "Dry, hard or irregular stools", "vata"), opt("B", "Loose or frequent stools", "pitta"), opt("C", "Regular but sometimes sluggish", "kapha")],
  },
  {
    id: 16,
    topic: "Sleep",
    options: [opt("A", "Light and interrupted", "vata"), opt("B", "Moderate, sometimes disturbed", "pitta"), opt("C", "Deep and prolonged", "kapha")],
  },
  {
    id: 17,
    topic: "Walking",
    options: [opt("A", "Fast and irregular", "vata"), opt("B", "Purposeful and moderate speed", "pitta"), opt("C", "Slow and steady", "kapha")],
  },
  {
    id: 18,
    topic: "Speech",
    options: [opt("A", "Fast and excessive", "vata"), opt("B", "Clear, sharp and direct", "pitta"), opt("C", "Slow and calm", "kapha")],
  },
  {
    id: 19,
    topic: "Memory",
    options: [
      opt("A", "Quick learning, quick forgetting", "vata"),
      opt("B", "Sharp understanding and recall", "pitta"),
      opt("C", "Slow learning, long retention", "kapha"),
    ],
  },
  {
    id: 20,
    topic: "Emotional nature",
    options: [opt("A", "Worry, fear and anxiety", "vata"), opt("B", "Anger and irritability", "pitta"), opt("C", "Calmness and attachment", "kapha")],
  },
  {
    id: 21,
    topic: "Decision making",
    options: [opt("A", "Quick but frequently changing", "vata"), opt("B", "Fast and decisive", "pitta"), opt("C", "Slow but consistent", "kapha")],
  },
  {
    id: 22,
    topic: "Stress response",
    options: [opt("A", "Fear and restlessness", "vata"), opt("B", "Anger and frustration", "pitta"), opt("C", "Withdrawal and inactivity", "kapha")],
  },
  {
    id: 23,
    topic: "Food taste preference",
    options: [
      opt("A", "Sweet, sour and salty", "vata"),
      opt("B", "Sweet, bitter and astringent", "pitta"),
      opt("C", "Pungent, bitter and astringent", "kapha"),
    ],
  },
  {
    id: 24,
    topic: "Food temperature preference",
    options: [opt("A", "Warm and moist foods", "vata"), opt("B", "Cool and refreshing foods", "pitta"), opt("C", "Warm and light foods", "kapha")],
  },
  {
    id: 25,
    topic: "Climate preference",
    options: [opt("A", "Warm climate", "vata"), opt("B", "Cool climate", "pitta"), opt("C", "Warm and dry climate", "kapha")],
  },
  {
    id: 26,
    topic: "Physical activity",
    options: [opt("A", "Variable activity", "vata"), opt("B", "Moderate to intense activity", "pitta"), opt("C", "Low to moderate activity", "kapha")],
  },
  {
    id: 27,
    topic: "Energy pattern",
    options: [opt("A", "Variable energy levels", "vata"), opt("B", "High and driven", "pitta"), opt("C", "Steady and sustained", "kapha")],
  },
  {
    id: 28,
    topic: "Joint characteristics",
    options: [
      opt("A", "Dry, prominent or cracking", "vata"),
      opt("B", "Medium-sized and flexible", "pitta"),
      opt("C", "Large, stable and well-cushioned", "kapha"),
    ],
  },
  {
    id: 29,
    topic: "Body build",
    options: [opt("A", "Less muscle development", "vata"), opt("B", "Moderate muscle development", "pitta"), opt("C", "Well-developed musculature", "kapha")],
  },
  {
    id: 30,
    topic: "Work style",
    options: [opt("A", "Creative but inconsistent", "vata"), opt("B", "Ambitious and target-oriented", "pitta"), opt("C", "Patient and consistent", "kapha")],
  },
];

export const TOTAL_QUESTIONS = AYURVEDA_QUESTIONS.length;

export function getOption(question: AyurvedaQuestion, key: OptionKey): QuestionOption {
  return question.options.find((option) => option.key === key) as QuestionOption;
}
