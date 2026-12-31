import React, { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ClipboardCopy,
  FlaskConical,
  Info,
  Leaf,
  Lock,
  RefreshCw,
  ShieldAlert,
  User,
} from "lucide-react";
import {
  AYURVEDA_QUESTIONS,
  DOSHA_META,
  Dosha,
  OptionKey,
  TOTAL_QUESTIONS,
} from "../../lib/ayurvedaQuestions";
import {
  ASSESSMENT_DISCLAIMER,
  ASSESSMENT_TYPE_LABELS,
  AnswerMap,
  AssessmentType,
  buildReport,
  scoreDoshas,
} from "../../lib/ayurvedaScoring";

interface ArogyaKundaliProps {
  onNavigate: (path: string) => void;
}

const GENDER_OPTIONS = ["Male", "Female", "Other"] as const;

const DOSHA_FILL: Record<Dosha, string> = {
  vata: "bg-[#3f7f9f] dark:bg-[#7cc0dc]",
  pitta: "bg-[#c0512c] dark:bg-[#f08a63]",
  kapha: "bg-[#6f7f3a] dark:bg-[#b3c46a]",
};

const DOSHA_TRACK: Record<Dosha, string> = {
  vata: "bg-[#dceaf1] dark:bg-[#1e3742]",
  pitta: "bg-[#f6e1d7] dark:bg-[#3d261d]",
  kapha: "bg-[#e7ead7] dark:bg-[#2c3320]",
};

const DOSHA_TEXT: Record<Dosha, string> = {
  vata: "text-[#3f7f9f] dark:text-[#7cc0dc]",
  pitta: "text-[#c0512c] dark:text-[#f08a63]",
  kapha: "text-[#6f7f3a] dark:text-[#b3c46a]",
};

function formatToday(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const inputClass =
  "w-full rounded-[14px] border border-[#e3d9c6] bg-white px-4 py-3 text-[15px] text-[#1c2b24] placeholder:text-[#9a9588] focus:border-[#1d4a37] focus:outline-none focus:ring-2 focus:ring-[#1d4a37]/20 transition-colors min-h-[48px] dark:border-[#2c3e33] dark:bg-[#14211b] dark:text-[#e4efe5] dark:placeholder:text-[#7f9187] dark:focus:border-[#9fe870] dark:focus:ring-[#9fe870]/20";

const labelClass = "block text-sm font-semibold text-[#31463b] dark:text-[#cfdcd2] mb-1.5";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-[24px] border border-[#cfc4ad] bg-white px-5 py-3 text-sm font-semibold text-[#31463b] hover:bg-[#f7f1e3] transition-colors cursor-pointer min-h-[46px] dark:border-[#3a5044] dark:bg-[#17251f] dark:text-[#d3e0d5] dark:hover:bg-[#1f332a]";

export default function ArogyaKundali({ onNavigate }: ArogyaKundaliProps) {
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<string>("");
  const [assessmentType, setAssessmentType] = useState<AssessmentType>("prakriti");
  const [assessmentDate] = useState<string>(() => formatToday());
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [observations, setObservations] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const copyTimer = useRef<number | undefined>(undefined);

  const result = useMemo(() => scoreDoshas(answers, assessmentType), [answers, assessmentType]);
  const progressPercent = (result.completed / TOTAL_QUESTIONS) * 100;

  const hasCompletedData =
    result.completed > 0 ||
    patientName.trim() !== "" ||
    age.trim() !== "" ||
    gender !== "" ||
    observations.trim() !== "";

  const handleSelect = (questionId: number, key: OptionKey) => {
    setAnswers((prev) => ({ ...prev, [questionId]: key }));
  };

  const clearAll = () => {
    setAnswers({});
    setPatientName("");
    setAge("");
    setGender("");
    setAssessmentType("prakriti");
    setObservations("");
    setCopyStatus("idle");
    setResetOpen(false);
  };

  const handleResetClick = () => {
    if (hasCompletedData) {
      setResetOpen(true);
    } else {
      clearAll();
    }
  };

  const handleCopyReport = async () => {
    const report = buildReport({
      patientName,
      age,
      gender,
      assessmentDate,
      assessmentType,
      answers,
      observations,
      result,
    });
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(report);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = report;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyStatus("idle"), 2600);
  };

  return (
    <div className="min-h-screen bg-[#fbf6ec] text-[#1c2b24] font-sans antialiased dark:bg-[#101a15] dark:text-[#e4efe5]">
      {/* ===== Hero / Introduction ===== */}
      <section className="border-b border-[#e3d9c6] bg-gradient-to-b from-[#f4ecd9] to-[#fbf6ec] dark:border-[#2c3e33] dark:from-[#13221b] dark:to-[#101a15]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4a37] hover:text-[#143b2b] transition-colors cursor-pointer mb-6 dark:text-[#9fe870] dark:hover:text-[#c3f59b]"
          >
            <ArrowLeft size={16} /> Back to Pharma Hub
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1d4a37] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f4ecd9] mb-5 dark:bg-[#9fe870] dark:text-[#0e0f0c]">
                <Leaf size={14} />
                Patient Dosha Analysis
              </div>
              <h1 className="font-display font-black tracking-[-0.02em] text-[38px] leading-[1.05] sm:text-[52px] lg:text-[60px] text-[#143b2b] dark:text-[#eef6ec]">
                Ayurvedic Arogya Kundali
              </h1>
              <p className="mt-2 text-xl sm:text-2xl font-semibold text-[#b4672d] dark:text-[#e2a36b]">
                आयुर्वेद त्रिदोष परीक्षण
              </p>
              <p className="mt-5 text-base sm:text-lg leading-[1.7] text-[#4a5a50] dark:text-[#b9c9be] max-w-2xl">
                A questionnaire-based Ayurvedic assessment of Vata, Pitta and Kapha tendencies.
                Answer 30 multiple-choice questions for a Prakriti (constitutional nature) or
                Vikriti (current symptom) screening. Scores are calculated instantly in your
                browser, and the final result is shown at the end for review by an Ayurvedic
                practitioner.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#5d6a61] dark:text-[#9fb1a5]">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} className="text-[#1d4a37] dark:text-[#9fe870]" /> 30 questions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} className="text-[#1d4a37] dark:text-[#9fe870]" /> Instant scoring
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} className="text-[#1d4a37] dark:text-[#9fe870]" /> No login required
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[24px] border border-[#e3d9c6] bg-white p-3 shadow-[0_10px_30px_rgba(29,74,55,0.08)] dark:border-[#2c3e33] dark:bg-[#16231d] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
                <img
                  src="/images/pharma/arogya-kundali-doshas.png"
                  alt="Three Doshas in Ayurveda: Vata (air and space energy), Pitta (fire and water energy) and Kapha (earth and water energy)"
                  className="w-full h-auto rounded-[16px]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8">
        {/* ===== Patient information ===== */}
        <section className="rounded-[24px] border border-[#e3d9c6] bg-white p-5 sm:p-7 dark:border-[#2c3e33] dark:bg-[#16231d]">
          <div className="flex items-start gap-3 mb-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e7efe4] text-[#1d4a37] dark:bg-[#1f3a2e] dark:text-[#9fe870]">
              <User size={19} />
            </span>
            <div>
              <h2 className="font-display font-black tracking-[-0.01em] text-xl sm:text-2xl text-[#143b2b] dark:text-[#eef6ec]">
                Patient Information
              </h2>
              <p className="text-sm text-[#6b766d] mt-0.5 dark:text-[#93a69a]">
                Enter the details of the person being assessed.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <div>
              <label htmlFor="ak-name" className={labelClass}>
                Patient name
              </label>
              <input
                id="ak-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Enter full name"
                className={inputClass}
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="ak-age" className={labelClass}>
                Age
              </label>
              <input
                id="ak-age"
                type="number"
                min={0}
                max={120}
                inputMode="numeric"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Years"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ak-gender" className={labelClass}>
                Gender
              </label>
              <select
                id="ak-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className={inputClass}
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ak-date" className={labelClass}>
                Assessment date
              </label>
              <input
                id="ak-date"
                type="text"
                value={assessmentDate}
                readOnly
                aria-readonly="true"
                className="w-full rounded-[14px] border border-[#e3d9c6] bg-[#f8f4ea] px-4 py-3 text-[15px] text-[#4a5a50] cursor-default min-h-[48px] dark:border-[#2c3e33] dark:bg-[#111c17] dark:text-[#b9c9be]"
              />
            </div>
            <div className="sm:col-span-2">
              <span className={labelClass}>Assessment type</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Assessment type">
                {(Object.keys(ASSESSMENT_TYPE_LABELS) as AssessmentType[]).map((type) => {
                  const active = assessmentType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setAssessmentType(type)}
                      className={`text-left rounded-[14px] border px-4 py-3 transition-colors cursor-pointer min-h-[48px] ${
                        active
                          ? "border-[#1d4a37] bg-[#e7efe4] ring-1 ring-[#1d4a37]/30 dark:border-[#5aa87c] dark:bg-[#1d3a2d] dark:ring-[#5aa87c]/30"
                          : "border-[#e3d9c6] bg-white hover:bg-[#faf6ec] dark:border-[#2c3e33] dark:bg-[#14211b] dark:hover:bg-[#1b2c24]"
                      }`}
                    >
                      <span className="block text-sm font-bold text-[#143b2b] dark:text-[#eef6ec]">
                        {type === "prakriti" ? "Prakriti" : "Vikriti"}
                      </span>
                      <span className="block text-xs text-[#5d6a61] mt-0.5 dark:text-[#9fb1a5]">
                        {type === "prakriti"
                          ? "Constitutional nature"
                          : "Current symptom assessment"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ===== Progress bar ===== */}
        <section
          aria-label="Questionnaire progress"
          className="rounded-[24px] border border-[#e3d9c6] bg-white p-5 sm:p-6 dark:border-[#2c3e33] dark:bg-[#16231d]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-sm font-semibold text-[#31463b] dark:text-[#cfdcd2]">
              Questionnaire progress
            </p>
            <p className="text-sm font-bold text-[#1d4a37] dark:text-[#9fe870]" aria-live="polite">
              {result.completed} / {TOTAL_QUESTIONS} completed
            </p>
          </div>
          <div
            className="h-3 w-full rounded-full bg-[#ece4d3] overflow-hidden dark:bg-[#22332a]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL_QUESTIONS}
            aria-valuenow={result.completed}
            aria-valuetext={`${result.completed} of ${TOTAL_QUESTIONS} questions completed`}
          >
            <div
              className="h-full rounded-full bg-[#1d4a37] transition-[width] duration-300 ease-out dark:bg-[#9fe870]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#6b766d] dark:text-[#93a69a]">
              {result.remaining > 0
                ? `${result.remaining} question${result.remaining === 1 ? "" : "s"} remaining. The final result appears after all ${TOTAL_QUESTIONS} questions are answered.`
                : `All ${TOTAL_QUESTIONS} questions answered. Your result is ready below.`}
            </p>
            <button
              type="button"
              onClick={handleResetClick}
              className={secondaryButtonClass}
            >
              <RefreshCw size={15} /> New Patient / Reset
            </button>
          </div>
        </section>

        {/* ===== Questionnaire ===== */}
        <section className="space-y-4" aria-label="Questionnaire">
          <div>
            <h2 className="font-display font-black tracking-[-0.01em] text-xl sm:text-2xl text-[#143b2b] dark:text-[#eef6ec]">
              Dosha Questionnaire
            </h2>
            <p className="text-sm text-[#6b766d] mt-0.5 dark:text-[#93a69a]">
              Select one option that best describes the patient for each question. You can
              change any answer at any time.
            </p>
          </div>

          {AYURVEDA_QUESTIONS.map((question) => {
            const selectedKey = answers[question.id];
            return (
              <fieldset
                key={question.id}
                className={`rounded-[20px] border bg-white p-4 sm:p-5 transition-colors dark:bg-[#16231d] ${
                  selectedKey
                    ? "border-[#bfd3c3] dark:border-[#3a5a47]"
                    : "border-[#e3d9c6] dark:border-[#2c3e33]"
                }`}
              >
                <legend className="sr-only">
                  Question {question.id}. {question.topic}
                </legend>
                <div className="flex items-start gap-3 mb-3.5">
                  <span
                    className={`inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold transition-colors ${
                      selectedKey
                        ? "bg-[#1d4a37] text-white dark:bg-[#9fe870] dark:text-[#0e0f0c]"
                        : "bg-[#f1eadb] text-[#5d6a50] dark:bg-[#22332a] dark:text-[#a9bbae]"
                    }`}
                  >
                    Q{question.id}
                  </span>
                  <h3 className="text-base sm:text-[17px] font-bold leading-snug text-[#1c2b24] pt-0.5 dark:text-[#e4efe5]">
                    {question.topic}
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {question.options.map((option) => {
                    const checked = selectedKey === option.key;
                    const inputId = `q-${question.id}-${option.key}`;
                    return (
                      <label
                        key={option.key}
                        htmlFor={inputId}
                        className={`flex items-start gap-3 rounded-[14px] border p-3.5 cursor-pointer transition-colors min-h-[48px] ${
                          checked
                            ? "border-[#1d4a37] bg-[#e7efe4] ring-1 ring-[#1d4a37]/25 dark:border-[#5aa87c] dark:bg-[#1d3a2d] dark:ring-[#5aa87c]/25"
                            : "border-[#ece4d3] bg-[#fdfbf6] hover:bg-[#f7f1e3] hover:border-[#cfc4ad] dark:border-[#26382f] dark:bg-[#12201a] dark:hover:bg-[#1b2c24] dark:hover:border-[#3a5044]"
                        }`}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={`question-${question.id}`}
                          value={option.key}
                          checked={checked}
                          onChange={() => handleSelect(question.id, option.key)}
                          className="sr-only peer"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors ${
                            checked
                              ? "border-[#1d4a37] bg-[#1d4a37] text-white dark:border-[#9fe870] dark:bg-[#9fe870] dark:text-[#0e0f0c]"
                              : "border-[#cfc4ad] bg-white text-[#6b766d] dark:border-[#3a5044] dark:bg-[#16231d] dark:text-[#93a69a]"
                          }`}
                        >
                          {option.key}
                        </span>
                        <span className="flex-1 text-[15px] leading-snug text-[#22332a] pt-0.5 dark:text-[#d9e5db]">
                          <span className="font-semibold mr-1.5">{option.key}.</span>
                          {option.text}
                        </span>
                        {checked && (
                          <Check
                            size={18}
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-[#1d4a37] dark:text-[#9fe870]"
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </section>

        {/* ===== Results section (final result only after all 30 answers) ===== */}
        <section
          id="ak-results"
          aria-label="Dosha assessment results"
          className="rounded-[24px] border border-[#e3d9c6] bg-white p-5 sm:p-7 space-y-6 dark:border-[#2c3e33] dark:bg-[#16231d]"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#e7efe4] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#143b2b] mb-3 dark:bg-[#1f3a2e] dark:text-[#cfe6d2]">
              <Leaf size={13} /> Dosha Compilation
            </div>
            <h2 className="font-display font-black tracking-[-0.01em] text-xl sm:text-2xl text-[#143b2b] dark:text-[#eef6ec]">
              Assessment Result
            </h2>
            <p className="text-sm text-[#6b766d] mt-1 dark:text-[#93a69a]">
              {result.isComplete
                ? `All ${TOTAL_QUESTIONS} questions completed.`
                : `The final result will be shown here after all ${TOTAL_QUESTIONS} questions are answered.`}
            </p>
          </div>

          {!result.isComplete ? (
            <div
              className="rounded-[20px] border border-dashed border-[#d8cdb8] bg-[#faf6ec] p-6 sm:p-8 text-center dark:border-[#3a5044] dark:bg-[#14201a]"
              aria-live="polite"
            >
              <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#f1eadb] text-[#7a7460] dark:bg-[#22332a] dark:text-[#a9bbae]">
                <Lock size={20} />
              </span>
              <p className="font-display font-black text-lg sm:text-xl text-[#143b2b] dark:text-[#eef6ec]">
                Result locked until the questionnaire is complete
              </p>
              <p className="mt-2 text-sm sm:text-base text-[#4a5a50] leading-relaxed max-w-xl mx-auto dark:text-[#b9c9be]">
                {result.completed === 0
                  ? `No answers selected yet. Answer all ${TOTAL_QUESTIONS} questions to see the Vata, Pitta and Kapha scores and the interpretation.`
                  : `${result.completed} of ${TOTAL_QUESTIONS} questions answered. ${result.remaining} question${result.remaining === 1 ? "" : "s"} still to answer. Scores and interpretation stay hidden until the assessment is complete.`}
              </p>
            </div>
          ) : (
            <>
              {/* Three result cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.scores.map((score) => {
                  const meta = DOSHA_META[score.dosha];
                  const isTop = !result.isBalanced && result.predominant.includes(score.dosha);
                  return (
                    <div
                      key={score.dosha}
                      className={`rounded-[20px] border p-5 transition-colors ${
                        isTop
                          ? "border-[#1d4a37] bg-[#f2f7ef] dark:border-[#5aa87c] dark:bg-[#1b3127]"
                          : "border-[#e3d9c6] bg-[#fdfbf6] dark:border-[#2c3e33] dark:bg-[#14211b]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display font-black tracking-[0.06em] uppercase text-lg text-[#1c2b24] dark:text-[#eef6ec]">
                            {score.name}
                          </h3>
                          <p className="text-xs text-[#6b766d] mt-0.5 dark:text-[#93a69a]">
                            {meta.element} energy
                          </p>
                        </div>
                        {isTop && (
                          <span className="rounded-full bg-[#1d4a37] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white whitespace-nowrap dark:bg-[#9fe870] dark:text-[#0e0f0c]">
                            Highest
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-end justify-between gap-2">
                        <div>
                          <span className="block text-xs uppercase tracking-[0.08em] text-[#6b766d] dark:text-[#93a69a]">
                            Total marks
                          </span>
                          <span className="font-display font-black text-2xl text-[#143b2b] dark:text-[#eef6ec]">
                            {score.score}
                            <span className="text-base font-semibold text-[#6b766d] dark:text-[#93a69a]">
                              /{result.total}
                            </span>
                          </span>
                        </div>
                        <span
                          className={`font-display font-black text-3xl leading-none ${DOSHA_TEXT[score.dosha]}`}
                        >
                          {score.percentage}%
                        </span>
                      </div>

                      <div
                        className={`mt-4 h-2.5 w-full rounded-full overflow-hidden ${DOSHA_TRACK[score.dosha]}`}
                      >
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ease-out ${DOSHA_FILL[score.dosha]}`}
                          style={{ width: `${score.percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Predominant + interpretation */}
              <div
                className="rounded-[20px] border border-[#bfd3c3] bg-[#f2f7ef] p-5 sm:p-6 dark:border-[#35543f] dark:bg-[#1a2f25]"
                aria-live="polite"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5d6a61] dark:text-[#9fb1a5]">
                  {assessmentType === "prakriti" ? "Prakriti assessment" : "Vikriti assessment"}
                </p>
                <p className="mt-1.5 font-display font-black text-xl sm:text-2xl text-[#143b2b] dark:text-[#eef6ec]">
                  Assessment Result: {result.headline}
                </p>
                <p className="mt-2.5 text-sm sm:text-base text-[#31463b] leading-relaxed dark:text-[#c3d3c7]">
                  {result.interpretation}
                </p>
              </div>
            </>
          )}

          {/* Disclaimer */}
          <div className="flex items-start gap-3 rounded-[16px] border border-[#e8d3a8] bg-[#fdf6e3] p-4 sm:p-5 dark:border-[#5a4a26] dark:bg-[#221d12]">
            <ShieldAlert size={20} className="mt-0.5 shrink-0 text-[#a8641f] dark:text-[#e2a36b]" />
            <div>
              <p className="text-sm font-bold text-[#5c3d14] dark:text-[#f0d08f]">
                Medical disclaimer
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#6b5225] dark:text-[#cbb184]">
                {ASSESSMENT_DISCLAIMER} Prakriti and Vikriti are separate assessment types. This
                tool never labels a disease or confirms a diagnosis.
              </p>
            </div>
          </div>

          {/* Practitioner observations */}
          <div>
            <label htmlFor="ak-observations" className={labelClass}>
              Additional observations by Ayurvedic practitioner
            </label>
            <textarea
              id="ak-observations"
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              rows={4}
              placeholder="Enter practitioner notes, examination findings, or recommendations..."
              className={`${inputClass} resize-y min-h-[120px]`}
            />
            <p className="mt-1.5 text-xs text-[#6b766d] dark:text-[#93a69a]">
              Notes stay in this browser tab and are included in the copied report.
            </p>
          </div>

          {/* Report actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopyReport}
              disabled={!result.isComplete}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-[24px] bg-[#1d4a37] px-6 py-3 text-base font-semibold text-white hover:bg-[#143b2b] active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-h-[50px] dark:bg-[#9fe870] dark:text-[#0e0f0c] dark:hover:bg-[#b6f08a]"
            >
              {copyStatus === "copied" ? <Check size={18} /> : <ClipboardCopy size={18} />}
              {copyStatus === "copied"
                ? "Patient Report Copied"
                : copyStatus === "error"
                ? "Copy Failed – Try Again"
                : "Copy Complete Patient Report"}
            </button>
            <button
              type="button"
              onClick={handleResetClick}
              className={`sm:w-auto ${secondaryButtonClass} min-h-[50px] px-6 py-3 text-base`}
            >
              <RefreshCw size={17} /> New Patient / Reset
            </button>
          </div>
          {!result.isComplete && (
            <p className="flex items-center gap-1.5 text-xs text-[#6b766d] dark:text-[#93a69a]">
              <Info size={14} /> Copy report is available after all {TOTAL_QUESTIONS} questions
              are answered.
            </p>
          )}
        </section>

        <p className="text-xs leading-relaxed text-[#7a837b] max-w-3xl dark:text-[#8fa095]">
          Ayurvedic Arogya Kundali is an educational screening aid for Ayurvedic practitioners and
          students. Scores are calculated on this device and are not sent to any server.
        </p>

        <button
          type="button"
          onClick={() => onNavigate("/pharma/tools")}
          className="w-full overflow-hidden rounded-[24px] border border-[#e3d9c6] bg-white text-left transition-colors hover:bg-[#f7f1e3] cursor-pointer grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] dark:border-[#2c3e33] dark:bg-[#16231d] dark:hover:bg-[#1b2c24]"
        >
          <img
            src="/images/pharma/pharma-tools-hero.png"
            alt="Pharmaceutical calculators and measuring tools"
            className="h-48 w-full object-cover sm:h-full sm:min-h-[220px]"
            loading="lazy"
          />
          <div className="p-5 sm:p-7 flex flex-col items-start justify-center">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1d4a37] dark:text-[#9fe870]">
              <FlaskConical size={15} /> Pharmacy resources
            </span>
            <h2 className="mt-2 font-display font-black text-xl sm:text-2xl text-[#143b2b] dark:text-[#eef6ec]">
              Pharma Tools
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#4a5a50] dark:text-[#b9c9be]">
              Browse calculators for dosage, solutions, powder flow, and pharmaceutical
              calculations.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#1d4a37] dark:text-[#9fe870]">
              Explore Tools <ArrowRight size={16} />
            </span>
          </div>
        </button>
      </div>

      {/* ===== Reset confirmation dialog ===== */}
      {resetOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#143b2b]/45 px-4 py-6 dark:bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ak-reset-title"
          onClick={() => setResetOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[24px] border border-[#e3d9c6] bg-white p-6 sm:p-7 shadow-[0_24px_60px_rgba(20,59,43,0.25)] dark:border-[#2c3e33] dark:bg-[#16231d] dark:shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="ak-reset-title"
              className="font-display font-black tracking-[-0.01em] text-xl text-[#143b2b] dark:text-[#eef6ec]"
            >
              Start a new patient?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4a5a50] dark:text-[#b9c9be]">
              This will clear all selected answers, scores, patient information and practitioner
              observations. The report you copied stays in your clipboard. This action cannot be
              undone.
            </p>
            <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setResetOpen(false)}
                className={`flex-1 ${secondaryButtonClass}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={clearAll}
                autoFocus
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-[24px] bg-[#1d4a37] px-5 py-3 text-sm font-semibold text-white hover:bg-[#143b2b] transition-colors cursor-pointer min-h-[46px] dark:bg-[#9fe870] dark:text-[#0e0f0c] dark:hover:bg-[#b6f08a]"
              >
                <RefreshCw size={15} /> Clear and Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
