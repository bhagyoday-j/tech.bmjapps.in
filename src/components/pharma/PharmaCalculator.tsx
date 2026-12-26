import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  CalculatorDefinition,
  CalculatorField,
  PHARMA_CALCULATORS,
} from "../../lib/pharmaCalculators";
import ToolIcon from "./toolIcons";

interface PharmaCalculatorProps {
  calculator: CalculatorDefinition;
  onNavigate: (path: string) => void;
}

function buildDefaultValues(fields: CalculatorField[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of fields) {
    values[field.key] = field.defaultValue ?? "";
  }
  return values;
}

function fieldUnit(field: CalculatorField, values: Record<string, string>): string | undefined {
  return typeof field.unit === "function" ? field.unit(values) : field.unit;
}

export default function PharmaCalculator({ calculator, onNavigate }: PharmaCalculatorProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    buildDefaultValues(calculator.fields)
  );

  // Reset local input values when the page swaps to another calculator.
  React.useEffect(() => {
    setValues(buildDefaultValues(calculator.fields));
  }, [calculator.slug]);

  const visibleFields = calculator.fields.filter(
    (field) => !field.showWhen || field.showWhen(values)
  );

  const outcome = useMemo(() => {
    try {
      const res = calculator.compute(values);
      return { results: res.results ?? [], note: res.note, error: "" };
    } catch (err) {
      return {
        results: [],
        note: undefined,
        error: err instanceof Error ? err.message : "Check your inputs and try again.",
      };
    }
  }, [calculator, values]);

  const updateValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const resetValues = () => setValues(buildDefaultValues(calculator.fields));

  const related = PHARMA_CALCULATORS.filter(
    (calc) => calc.category === calculator.category && calc.slug !== calculator.slug
  ).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="bg-wise-sage text-wise-ink font-sans antialiased pb-16 min-h-screen">
      {/* ===== Header band ===== */}
      <header className="border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-10 sm:pb-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-sm font-medium text-wise-body mb-7"
          >
            <button
              type="button"
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <button
              type="button"
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma &amp; Healthcare
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <button
              type="button"
              onClick={() => onNavigate("/pharma#pharma-tools")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma Tools
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <span className="text-wise-mute truncate max-w-[180px] sm:max-w-xs">
              {calculator.name}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2 mb-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep">
              <span className="w-2 h-2 rounded-full bg-wise-positive" />
              Pharma tool
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-green-pale px-3.5 py-1 text-xs font-semibold text-wise-positive-deep">
              <ToolIcon icon={calculator.icon} size={14} />
              {calculator.category}
            </div>
          </div>

          <h1 className="font-display font-black tracking-[-0.03em] text-[34px] leading-[1.02] sm:text-[52px] lg:text-[64px] text-wise-ink max-w-4xl">
            {calculator.name}
          </h1>

          <p className="mt-5 text-lg sm:text-xl leading-[1.55] text-wise-body max-w-3xl">
            {calculator.description}
          </p>
        </div>
      </header>

      {/* ===== Main content ===== */}
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left column: inputs and results */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Input card */}
          <section
            aria-label="Calculator inputs"
            className="rounded-[24px] bg-wise-canvas p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-display font-black tracking-[-0.02em] text-2xl text-wise-ink">
                  Enter values
                </h2>
                <p className="text-sm text-wise-mute mt-1">
                  Results update as you type. All calculations run in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={resetValues}
                className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-4 py-2.5 text-sm font-semibold text-wise-ink hover:bg-wise-green-pale active:scale-[0.98] transition-all cursor-pointer min-h-[44px]"
              >
                <RotateCcw size={15} />
                Reset
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visibleFields.map((field) => {
                const unit = fieldUnit(field, values);
                const id = `calc-${calculator.slug}-${field.key}`;
                const isFullWidth = field.type !== "number";
                return (
                  <div
                    key={field.key}
                    className={isFullWidth ? "sm:col-span-2 min-w-0" : "min-w-0"}
                  >
                    <label
                      htmlFor={id}
                      className="block text-sm font-semibold text-wise-ink mb-1.5"
                    >
                      {field.label}
                      {unit && (
                        <span className="font-normal text-wise-mute"> ({unit})</span>
                      )}
                    </label>

                    {field.type === "select" ? (
                      <select
                        id={id}
                        value={values[field.key] ?? ""}
                        onChange={(e) => updateValue(field.key, e.target.value)}
                        className="w-full rounded-[12px] bg-wise-canvas border border-wise-ink px-4 py-3 text-base text-wise-ink focus:outline-none focus:ring-4 focus:ring-wise-green/60 min-h-[48px]"
                      >
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={id}
                        type={field.type === "number" ? "number" : "text"}
                        inputMode={field.type === "number" ? "decimal" : "text"}
                        step={field.type === "number" ? field.step || "any" : undefined}
                        min={field.type === "number" ? field.min : undefined}
                        max={field.type === "number" ? field.max : undefined}
                        placeholder={field.placeholder}
                        value={values[field.key] ?? ""}
                        onChange={(e) => updateValue(field.key, e.target.value)}
                        className="w-full rounded-[12px] bg-wise-canvas border border-wise-ink px-4 py-3 text-base text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60 min-h-[48px]"
                      />
                    )}

                    {field.help && (
                      <p className="text-xs text-wise-mute mt-1.5 leading-relaxed">{field.help}</p>
                    )}
                  </div>
                );
              })}
            </form>
          </section>

          {/* Results card */}
          <section
            aria-label="Calculator results"
            aria-live="polite"
            className="rounded-[24px] bg-wise-canvas p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="font-display font-black tracking-[-0.02em] text-2xl text-wise-ink">
                Result
              </h2>
              {!outcome.error && outcome.results.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-wise-green-pale px-3 py-1 text-xs font-semibold text-wise-positive-deep">
                  <Check size={13} strokeWidth={3} />
                  Calculated
                </span>
              )}
            </div>

            {outcome.error ? (
              <div
                role="alert"
                className="rounded-[16px] bg-[#fdecec] px-4 py-3.5 text-sm font-medium text-wise-negative-deep"
              >
                {outcome.error}
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {outcome.results.map((row, idx) => (
                    <div
                      key={`${row.label}-${idx}`}
                      className={`rounded-[16px] px-4 py-4 sm:px-5 flex flex-wrap items-center justify-between gap-2 ${
                        row.highlight ? "bg-wise-green-pale" : "bg-wise-sage"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-wise-body">{row.label}</div>
                        {row.note && (
                          <div className="text-xs text-wise-mute mt-0.5">{row.note}</div>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`font-display font-black tracking-[-0.02em] text-wise-ink break-words ${
                            row.highlight ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
                          }`}
                        >
                          {row.value}
                        </span>
                        {row.unit && (
                          <span className="text-sm font-medium text-wise-body">{row.unit}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {outcome.note && (
                  <p className="mt-4 text-sm leading-relaxed text-wise-body">{outcome.note}</p>
                )}
              </>
            )}
          </section>

          {/* Related tools */}
          {related.length > 0 && (
            <section aria-label="Related pharma tools" className="rounded-[24px] bg-wise-canvas p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-display font-black tracking-[-0.02em] text-xl text-wise-ink">
                  More in {calculator.category}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate("/pharma#pharma-tools")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-wise-ink-deep hover:text-wise-positive-deep transition-colors cursor-pointer"
                >
                  All pharma tools <ArrowRight size={15} />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {related.map((calc) => (
                  <button
                    key={calc.slug}
                    type="button"
                    onClick={() => onNavigate(`/pharma/${calc.slug}`)}
                    className="group flex items-start gap-3 rounded-[16px] bg-wise-sage hover:bg-wise-green-pale p-4 text-left transition-colors cursor-pointer"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wise-canvas text-wise-ink">
                      <ToolIcon icon={calc.icon} size={18} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-wise-ink group-hover:text-wise-ink-deep">
                        {calc.name}
                      </span>
                      <span className="block text-xs text-wise-body mt-0.5 line-clamp-2">
                        {calc.description}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right column: formula, notes, and back link */}
        <aside className="lg:col-span-4 space-y-5 min-w-0">
          <div className="rounded-[24px] bg-wise-ink p-6 sm:p-7 text-wise-sage">
            <div className="flex items-center gap-2 text-wise-green font-semibold mb-3">
              <Calculator size={18} />
              Formula
            </div>
            <div className="rounded-[16px] bg-wise-ink-deep p-4 font-sans text-sm leading-relaxed text-wise-sage whitespace-pre-line break-words">
              {calculator.formula}
            </div>
            {calculator.formulaNote && (
              <p className="mt-3 text-sm leading-relaxed text-wise-sage/80">
                {calculator.formulaNote}
              </p>
            )}
          </div>

          {calculator.notes && calculator.notes.length > 0 && (
            <div className="rounded-[24px] bg-wise-canvas p-6">
              <div className="flex items-center gap-2 text-wise-ink font-semibold mb-3">
                <ShieldCheck size={18} className="text-wise-positive" />
                Good to know
              </div>
              <ul className="space-y-2.5">
                {calculator.notes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-sm leading-relaxed text-wise-body">
                    <ChevronRight size={15} className="mt-0.5 shrink-0 text-wise-positive" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate("/pharma#pharma-tools")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
          >
            <ArrowLeft size={17} />
            All pharma tools
          </button>

          <div className="rounded-[24px] bg-wise-sage p-5">
            <p className="text-sm leading-relaxed text-wise-body">
              <strong className="font-semibold text-wise-ink">For education and lab use.</strong>{" "}
              Check input units carefully. For clinical decisions, follow local guidelines and
              product labels.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
