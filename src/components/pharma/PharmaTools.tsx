import React from "react";
import { ArrowLeft, ArrowRight, FlaskConical } from "lucide-react";
import { PHARMA_TOOLS } from "../../lib/pharmaCalculators";
import PharmaToolsGrid from "./PharmaToolsGrid";

interface PharmaToolsProps {
  onNavigate: (path: string) => void;
}

export default function PharmaTools({ onNavigate }: PharmaToolsProps) {
  return (
    <div className="min-h-screen bg-wise-sage text-wise-ink font-sans antialiased pb-16">
      {/* ===== Header band ===== */}
      <header className="border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-10 sm:pb-12">
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-wise-ink-deep hover:text-wise-positive-deep transition-colors cursor-pointer mb-6"
          >
            <ArrowLeft size={16} /> Back to Pharma Hub
          </button>

          <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-5">
            <span className="w-2 h-2 rounded-full bg-wise-positive" />
            Pharma tools
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-7">
              <h1 className="font-display font-black tracking-[-0.03em] text-[34px] leading-[1.02] sm:text-[52px] lg:text-[64px] text-wise-ink">
                Calculators and measuring tools
              </h1>
              <p className="mt-5 text-lg sm:text-xl leading-[1.55] text-wise-body max-w-2xl">
                Free, fast tools for pharmaceutical calculations, powder flow, solutions, and
                clinical practice. Most run fully in your browser.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-wise-mute whitespace-nowrap">
                <FlaskConical size={16} className="text-wise-positive" />
                {PHARMA_TOOLS.length} tools
              </span>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-[24px] border border-wise-ink/10 bg-wise-canvas p-3 shadow-[0_10px_30px_rgba(29,74,55,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
                <img
                  src="/images/pharma/pharma-tools-hero.png"
                  alt="Calculators and measuring tools: powder and density, solutions and lab, dose and Ayurveda"
                  className="w-full h-auto rounded-[16px]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ===== Tools list ===== */}
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
        <PharmaToolsGrid onNavigate={onNavigate} />

        <p className="mt-8 text-sm text-wise-mute">
          For education and lab use. Always check units and follow local guidelines before you use
          a result in practice.
        </p>

        <button
          type="button"
          onClick={() => onNavigate("/pharma/arogya-kundali")}
          className="mt-8 w-full overflow-hidden rounded-[24px] border border-wise-ink/10 bg-wise-canvas text-left transition-colors hover:bg-wise-green-pale cursor-pointer grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
        >
          <img
            src="/images/pharma/arogya-kundali-doshas.png"
            alt="The three Ayurvedic doshas: Vata, Pitta, and Kapha"
            className="h-48 w-full object-cover sm:h-full sm:min-h-[220px]"
            loading="lazy"
          />
          <div className="p-5 sm:p-7 flex flex-col items-start justify-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-wise-ink-deep">
              Assessment tool
            </span>
            <h2 className="mt-2 font-display font-black text-xl sm:text-2xl text-wise-ink">
              Ayurvedic Arogya Kundali
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-wise-body">
              Complete a 30-question Tridosha assessment and view your results privately in your
              browser.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-wise-ink-deep">
              Start Assessment <ArrowRight size={16} />
            </span>
          </div>
        </button>

        <div className="mt-8">
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-pale active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
          >
            <ArrowLeft size={17} />
            Back to Pharma Hub
          </button>
        </div>
      </main>
    </div>
  );
}
