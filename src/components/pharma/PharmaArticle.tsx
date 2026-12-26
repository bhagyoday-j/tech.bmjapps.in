import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  ShieldCheck,
  Twitter,
} from "lucide-react";
import { Post } from "../../types";

interface PharmaArticleMeta {
  previous: { title: string; category: string; slug: string } | null;
  next: { title: string; category: string; slug: string } | null;
  related: Post[];
}

interface PharmaArticleProps {
  post: Post;
  meta: PharmaArticleMeta | null;
  onNavigate: (path: string) => void;
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default function PharmaArticle({ post, meta, onNavigate }: PharmaArticleProps) {
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([]);
  const [activeHeadingId, setActiveHeadingId] = useState("");
  const [copied, setCopied] = useState(false);

  // Assign heading ids and build table of contents after the HTML renders.
  useEffect(() => {
    const timer = setTimeout(() => {
      const container = document.getElementById("pharma-article-content");
      if (!container) return;
      const headingEls = container.querySelectorAll("h2, h3");
      const extracted = Array.from(headingEls).map((el, index) => {
        const id = `pharma-heading-${index}`;
        el.id = id;
        return {
          id,
          text: (el as HTMLElement).innerText,
          level: el.tagName === "H2" ? 2 : 3,
        };
      });
      setHeadings(extracted);
      setActiveHeadingId(extracted[0]?.id || "");
    }, 60);
    return () => clearTimeout(timer);
  }, [post.slug]);

  // Scroll spy for the table of contents.
  useEffect(() => {
    if (headings.length === 0) return;
    const handleScroll = () => {
      let current = headings[0]?.id || "";
      for (const heading of headings) {
        const el = document.getElementById(heading.id);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = heading.id;
        }
      }
      setActiveHeadingId(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headings]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-wise-sage text-wise-ink font-sans antialiased pb-16">
      {/* ===== Article hero (sage canvas) ===== */}
      <header className="border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-10 sm:pb-12">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-sm font-medium text-wise-body mb-7"
          >
            <button
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <button
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma &amp; Healthcare
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <span className="text-wise-mute truncate max-w-[180px] sm:max-w-xs">{post.title}</span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-5">
            <span className="w-2 h-2 rounded-full bg-wise-positive" />
            Pharma guide
          </div>

          <h1 className="font-display font-black tracking-[-0.03em] text-[34px] leading-[1.02] sm:text-[52px] lg:text-[64px] text-wise-ink max-w-4xl">
            {post.title}
          </h1>

          <p className="mt-5 text-lg sm:text-xl leading-[1.55] text-wise-body max-w-3xl">
            {post.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-wise-body">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wise-ink text-wise-green text-sm font-bold">
                {post.author
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <span className="font-semibold text-wise-ink">{post.author}</span>
            </div>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} />
              {formatDate(post.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} />
              {post.readingTime} min read
            </span>
          </div>

          {post.featuredImage && (
            <div className="mt-8 rounded-[24px] overflow-hidden bg-wise-green-pale aspect-[16/8] sm:aspect-[16/6]">
              <img
                src={post.featuredImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </header>

      {/* ===== Article body + sidebar ===== */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main content card */}
          <article className="lg:col-span-8 rounded-[24px] bg-wise-canvas p-6 sm:p-9 lg:p-10">
            <div
              id="pharma-article-content"
              className="pharma-prose"
              dangerouslySetInnerHTML={{ __html: post.contentHtml || "" }}
            />

            {/* Tags */}
            <div className="mt-10 pt-6 border-t border-wise-ink/10">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-wise-mute mb-3">
                Topics
              </div>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => onNavigate("/pharma")}
                    className="rounded-full bg-wise-sage hover:bg-wise-green-pale px-3.5 py-1.5 text-sm font-medium text-wise-ink-deep transition-colors cursor-pointer"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Inline disclaimer */}
            <div className="mt-7 rounded-[16px] bg-wise-green-pale p-5 flex items-start gap-3">
              <ShieldCheck size={20} className="shrink-0 mt-0.5 text-wise-positive-deep" />
              <p className="text-sm leading-relaxed text-wise-positive-deep">
                <strong className="font-semibold">Educational content only.</strong> This article
                does not replace advice from a qualified doctor or pharmacist. Never change a
                medicine or treatment plan without professional guidance.
              </p>
            </div>

            {/* Prev / Next navigation */}
            {meta && (meta.previous || meta.next) && (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {meta.previous ? (
                  <button
                    onClick={() => onNavigate(`/${meta.previous.category}/${meta.previous.slug}`)}
                    className="rounded-[16px] bg-wise-sage hover:bg-wise-green-pale p-5 text-left transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-wise-mute mb-1.5">
                      <ArrowLeft size={13} /> Previous guide
                    </span>
                    <span className="block text-sm font-semibold text-wise-ink line-clamp-2 leading-snug">
                      {meta.previous.title}
                    </span>
                  </button>
                ) : (
                  <div />
                )}
                {meta.next ? (
                  <button
                    onClick={() => onNavigate(`/${meta.next.category}/${meta.next.slug}`)}
                    className="rounded-[16px] bg-wise-sage hover:bg-wise-green-pale p-5 text-right transition-colors cursor-pointer"
                  >
                    <span className="flex items-center justify-end gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-wise-mute mb-1.5">
                      Next guide <ArrowRight size={13} />
                    </span>
                    <span className="block text-sm font-semibold text-wise-ink line-clamp-2 leading-snug">
                      {meta.next.title}
                    </span>
                  </button>
                ) : (
                  <div />
                )}
              </div>
            )}
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24 self-start">
            {headings.length > 0 && (
              <div className="rounded-[24px] bg-wise-canvas p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-wise-mute mb-4">
                  On this page
                </h2>
                <ul className="space-y-2.5 text-sm">
                  {headings.map((heading) => (
                    <li
                      key={heading.id}
                      style={{ paddingLeft: `${(heading.level - 2) * 14}px` }}
                    >
                      <button
                        onClick={() => {
                          document
                            .getElementById(heading.id)
                            ?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className={`text-left leading-snug transition-colors cursor-pointer ${
                          activeHeadingId === heading.id
                            ? "font-semibold text-wise-ink"
                            : "text-wise-mute hover:text-wise-ink"
                        }`}
                      >
                        {heading.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-[24px] bg-wise-canvas p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-wise-mute mb-4">
                Share this guide
              </h2>
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() =>
                    window.open(
                      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        post.title
                      )}&url=${encodeURIComponent(window.location.href)}`
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-ink px-5 py-3 text-sm font-semibold text-wise-canvas hover:bg-wise-ink-deep transition-colors cursor-pointer min-h-[44px]"
                >
                  <Twitter size={16} />
                  Share on X
                </button>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-sage px-5 py-3 text-sm font-semibold text-wise-ink hover:bg-wise-green-pale transition-colors cursor-pointer min-h-[44px]"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Link copied" : "Copy link"}
                </button>
              </div>
            </div>

            <div className="rounded-[24px] bg-wise-ink p-6 text-wise-sage">
              <div className="flex items-center gap-2 text-wise-green font-semibold mb-2.5">
                <ShieldCheck size={18} />
                Health note
              </div>
              <p className="text-sm leading-relaxed text-wise-sage/85">
                Symptoms and medicine needs differ from person to person. Ask a pharmacist or
                doctor before making any change to your treatment.
              </p>
              <button
                onClick={() => onNavigate("/pharma")}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-wise-green hover:text-wise-green-active transition-colors cursor-pointer"
              >
                More pharma guides <ArrowRight size={15} />
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* ===== Related guides ===== */}
      {meta && meta.related.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 mt-14">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[34px] leading-[1.08] text-wise-ink">
              Related guides
            </h2>
            <button
              onClick={() => onNavigate("/pharma")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-wise-ink-deep hover:text-wise-positive-deep transition-colors cursor-pointer"
            >
              All pharma articles <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {meta.related.map((related) => (
              <article
                key={related.slug}
                className="group rounded-[24px] bg-wise-canvas p-5 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(`/${related.category}/${related.slug}`)}
                  className="aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-wise-green-pale mb-4 cursor-pointer"
                  aria-label={`Read ${related.title}`}
                >
                  <img
                    src={related.featuredImage}
                    alt={related.title}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    loading="lazy"
                  />
                </button>
                <div className="flex items-center gap-3 text-xs font-medium text-wise-mute mb-2">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={13} />
                    {formatDate(related.date)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} />
                    {related.readingTime} min read
                  </span>
                </div>
                <h3
                  onClick={() => onNavigate(`/${related.category}/${related.slug}`)}
                  className="text-base font-semibold leading-snug text-wise-ink group-hover:text-wise-ink-deep cursor-pointer transition-colors"
                >
                  {related.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-wise-body line-clamp-2 flex-1">
                  {related.description}
                </p>
                <button
                  onClick={() => onNavigate(`/${related.category}/${related.slug}`)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-wise-ink hover:text-wise-positive-deep transition-colors cursor-pointer"
                >
                  Read guide
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
