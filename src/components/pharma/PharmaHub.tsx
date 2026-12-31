import { useMemo } from "react";
import { ArrowRight, ArrowUpRight, FlaskConical, Leaf } from "lucide-react";
import { Post } from "../../types";
import { PHARMA_TOOLS } from "../../lib/pharmaCalculators";
import { PHARMA_ARTICLES_TOPIC_KEY, PHARMA_TOPICS } from "../../lib/pharmaTopics";

interface PharmaHubProps {
  posts: Post[];
  onNavigate: (path: string) => void;
}

export default function PharmaHub({ posts, onNavigate }: PharmaHubProps) {

  const sortedPosts = useMemo(
    () =>
      [...posts]
        .filter((post) => post.category === "pharma")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [posts]
  );

  const goToArticles = (topicId: string) => {
    try {
      window.sessionStorage.setItem(PHARMA_ARTICLES_TOPIC_KEY, topicId);
    } catch {
      // Ignore storage errors.
    }
    onNavigate("/pharma/articles");
  };

  return (
    <div className="bg-wise-canvas text-wise-ink font-sans antialiased">
      {/* ===== Hero band (sage canvas) ===== */}
      <section className="bg-wise-sage border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div>
            {/* Headline column */}
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-4 py-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-6">
                <span className="w-2 h-2 rounded-full bg-wise-positive" />
                Pharma &amp; Healthcare
              </div>
              <h1 className="font-display font-black tracking-[-0.03em] text-[44px] leading-[0.98] sm:text-[64px] lg:text-[82px] text-wise-ink">
                Medicine,
                <br />
                made clear.
              </h1>
              <p className="mt-6 text-lg sm:text-xl leading-[1.55] text-wise-body max-w-xl">
                Practical guides on pharmacy, pharmacology, medicine safety, and modern healthcare.
                Written for students, pharmacists, clinicians, and curious readers.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => goToArticles("all")}
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  Explore articles
                  <ArrowRight size={18} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate("/pharma/tools")}
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  Explore Tools
                  <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => onNavigate("/pharma/arogya-kundali")}
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  Ayurvedic Arogya Kundali
                  <ArrowRight size={18} />
                </button>
              </div>

              <p className="mt-6 text-sm text-wise-mute">
                For education only. Always talk to a qualified clinician about your own health.
              </p>
            </div>

          </div>

          {/* Stat strip */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: String(sortedPosts.length), label: "Evidence-based guides" },
              { value: String(PHARMA_TOPICS.length), label: "Care topics covered" },
              { value: "0", label: "Sponsored drug promotions" },
              { value: "100%", label: "Free to read" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-[24px] bg-wise-canvas px-5 py-4"
              >
                <div className="font-display font-black text-2xl sm:text-3xl text-wise-ink tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-wise-mute mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Quick access band (Tools + Arogya Kundali) ===== */}
      <section
        id="quick-access"
        className="bg-wise-sage border-b border-wise-ink/10 py-12 sm:py-14 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
              <span className="w-2 h-2 rounded-full bg-wise-positive" />
              Start here
            </div>
            <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
              Start with what you need
            </h2>
            <p className="mt-3 text-base sm:text-lg text-wise-body">
              Open a pharma calculator, read a guide, or check your Ayurvedic dosha balance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Tools card */}
            <div className="rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-6 sm:p-8 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-5">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                  <FlaskConical size={22} />
                </span>
                <span className="rounded-full bg-wise-sage px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-wise-ink-deep whitespace-nowrap">
                  {PHARMA_TOOLS.length} tools
                </span>
              </div>
              <h3 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[28px] leading-[1.1] text-wise-ink">
                Pharma Tools
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-wise-body flex-1">
                Fast calculators for dosage, solutions, powder flow, and pharmaceutical
                calculations. Most run fully in your browser.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("/pharma/tools")}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px] self-start"
              >
                Explore Tools
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Arogya Kundali card */}
            <div className="rounded-[24px] bg-wise-ink text-wise-sage p-6 sm:p-8 flex flex-col border border-wise-ink/10">
              <div className="flex items-start justify-between gap-3 mb-5">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                  <Leaf size={22} />
                </span>
                <span className="rounded-full bg-wise-ink-deep px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-wise-green whitespace-nowrap">
                  Assessment tool
                </span>
              </div>
              <h3 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[28px] leading-[1.1] text-wise-green">
                Ayurvedic Arogya Kundali
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-wise-sage/85 flex-1">
                A 30-question Tridosha screening for Prakriti and Vikriti. Get instant scores
                and a shareable summary, private to your browser.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("/pharma/arogya-kundali")}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px] self-start"
              >
                Start Assessment
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Articles card */}
            <div className="rounded-[24px] bg-wise-green-pale border border-wise-ink/10 p-6 sm:p-8 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-5">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-wise-ink text-wise-green">
                  <ArrowUpRight size={22} />
                </span>
                <span className="rounded-full bg-wise-canvas px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-wise-ink-deep whitespace-nowrap">
                  {sortedPosts.length} guides
                </span>
              </div>
              <h3 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[28px] leading-[1.1] text-wise-ink">
                Pharma Articles
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-wise-body flex-1">
                Clear, referenced guides on pharmacy, pharmacology, medicine safety, and modern
                healthcare.
              </p>
              <button
                type="button"
                onClick={() => goToArticles("all")}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-ink px-6 py-3 text-base font-semibold text-wise-green hover:bg-wise-ink-deep active:scale-[0.98] transition-all cursor-pointer min-h-[48px] self-start"
              >
                Browse Articles
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
