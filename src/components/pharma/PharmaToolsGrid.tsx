import { ArrowRight } from "lucide-react";
import { PHARMA_TOOLS } from "../../lib/pharmaCalculators";
import ToolIcon from "./toolIcons";

interface PharmaToolsGridProps {
  onNavigate: (path: string) => void;
}

export default function PharmaToolsGrid({ onNavigate }: PharmaToolsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {PHARMA_TOOLS.map((tool) => (
        <button
          key={tool.slug}
          type="button"
          onClick={() => onNavigate(`/pharma/${tool.slug}`)}
          className="group text-left rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-6 transition-colors hover:bg-wise-green-pale focus:outline-none focus:ring-4 focus:ring-wise-green/60 flex flex-col min-h-[190px] cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-wise-sage text-wise-ink group-hover:bg-wise-green transition-colors">
              <ToolIcon icon={tool.icon} />
            </span>
            <span className="rounded-full bg-wise-sage px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-wise-ink-deep whitespace-nowrap">
              {tool.category}
            </span>
          </div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] leading-snug text-wise-ink">
            {tool.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-wise-body flex-1">
            {tool.description}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-wise-ink-deep">
            Open tool
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      ))}
    </div>
  );
}
