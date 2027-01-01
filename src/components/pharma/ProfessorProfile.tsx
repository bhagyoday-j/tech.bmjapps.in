import React from "react";

interface ProfessorProfileProps {
  onNavigate: (path: string) => void;
}

export default function ProfessorProfile({ onNavigate }: ProfessorProfileProps) {
  return (
    <div className="bg-wise-sage text-wise-ink font-sans antialiased py-16 px-5">
      <div className="max-w-2xl mx-auto rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-8 sm:p-10 text-center">
        <p className="font-display font-black tracking-[-0.02em] text-2xl sm:text-3xl text-wise-ink">
          Developed by Dr. Nitin G. Sutar
        </p>
        <p className="mt-3 text-base sm:text-lg text-wise-body">
          HOD, Dept. of Pharmacognosy, Sanjivani College of Pharmaceutical Education and Research, (Autonomous) Kopargaon.
        </p>
        <button
          type="button"
          onClick={() => onNavigate("/pharma")}
          className="mt-8 inline-flex items-center justify-center rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer min-h-[48px]"
        >
          Back to Pharma Hub
        </button>
      </div>
    </div>
  );
}
