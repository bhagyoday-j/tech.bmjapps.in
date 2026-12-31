import React, { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FlaskConical,
  HeartPulse,
  Leaf,
  MonitorSmartphone,
  ShieldCheck,
  Syringe,
} from "lucide-react";
import { Post } from "../../types";
import { trackEvent } from "../../lib/analytics";
import { PHARMA_TOOLS } from "../../lib/pharmaCalculators";
import PharmaToolsGrid from "./PharmaToolsGrid";

interface PharmaHubProps {
  posts: Post[];
  onNavigate: (path: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

interface Topic {
  id: string;
  name: string;
  desc: string;
  tags: string[];
  icon: React.ReactNode;
  dark?: boolean;
}

const TOPICS: Topic[] = [
  {
    id: "clinical-pharmacy",
    name: "Clinical Pharmacy",
    desc: "Medication reviews, therapy management, and patient counselling.",
    tags: ["clinical-pharmacy", "medication-therapy", "patient-care", "pharmacy"],
    icon: <ClipboardCheck size={22} />,
  },
  {
    id: "pharmacology",
    name: "Pharmacology",
    desc: "How drugs act on the body and how the body handles them.",
    tags: ["pharmacology", "pharmacokinetics", "drug-mechanism", "medicine"],
    icon: <FlaskConical size={22} />,
  },
  {
    id: "antibiotics",
    name: "Antibiotics & Stewardship",
    desc: "Safer prescribing and the fight against resistance.",
    tags: ["antibiotics", "antimicrobial-stewardship", "patient-safety"],
    icon: <ShieldCheck size={22} />,
    dark: true,
  },
  {
    id: "digital-health",
    name: "Digital Health",
    desc: "e-Prescribing, informatics, and safer medication systems.",
    tags: ["digital-health", "pharmacy-informatics", "e-prescribing", "patient-safety"],
    icon: <MonitorSmartphone size={22} />,
  },
  {
    id: "vaccines",
    name: "Vaccines & Public Health",
    desc: "Immunisation, cold chain, and prevention at scale.",
    tags: ["vaccines", "public-health", "immunization", "pharmacy-operations"],
    icon: <Syringe size={22} />,
  },
  {
    id: "everyday-health",
    name: "Everyday Health",
    desc: "Clear health literacy for safer daily decisions.",
    tags: ["patient-care", "medicine", "public-health"],
    icon: <HeartPulse size={22} />,
  },
];

const SAFETY_STEPS = [
  { label: "I know what each medicine is for", desc: "Match every product to a clear health reason." },
  { label: "I checked for duplicate ingredients", desc: "Two brand names can hide the same active drug." },
  { label: "I asked about interactions", desc: "Include supplements, vitamins, and herbal products." },
  { label: "I have a review date booked", desc: "Medicines should be reviewed as health needs change." },
];

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function topicMatches(post: Post, topic: Topic) {
  return post.tags.some((tag) => topic.tags.includes(tag));
}

export default function PharmaHub({
  posts,
  onNavigate,
  searchQuery = "",
  onClearSearch,
}: PharmaHubProps) {
  const [activeTopic, setActiveTopic] = useState("all");
  const [checked, setChecked] = useState<boolean[]>(SAFETY_STEPS.map(() => false));
  const [email, setEmail] = useState("");
  const [subscribeState, setSubscribeState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const articlesRef = useRef<HTMLDivElement>(null);

  const completed = checked.filter(Boolean).length;

  const sortedPosts = useMemo(
    () =>
      [...posts]
        .filter((post) => post.category === "pharma")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [posts]
  );

  const activeTopicObj = TOPICS.find((topic) => topic.id === activeTopic);
  const trimmedQuery = searchQuery.trim();

  const searchedPosts = useMemo(() => {
    if (!trimmedQuery) return sortedPosts;
    const q = trimmedQuery.toLowerCase();
    return sortedPosts.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [sortedPosts, trimmedQuery]);

  const filteredPosts = useMemo(() => {
    if (!activeTopicObj) return searchedPosts;
    return searchedPosts.filter((post) => topicMatches(post, activeTopicObj));
  }, [searchedPosts, activeTopicObj]);

  const featuredPost = filteredPosts[0];
  const gridPosts = filteredPosts.slice(1);

  const scrollToArticles = () => {
    articlesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectTopic = (topicId: string) => {
    setActiveTopic(topicId);
    setTimeout(scrollToArticles, 40);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setSubscribeState("error");
      return;
    }
    setSubscribeState("loading");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error("subscribe failed");
      trackEvent("newsletter_subscribe", { section: "pharma" });
      setSubscribeState("done");
      setEmail("");
    } catch {
      setSubscribeState("error");
    }
  };

  return (
    <div className="bg-wise-canvas text-wise-ink font-sans antialiased">
      {/* ===== Hero band (sage canvas) ===== */}
      <section className="bg-wise-sage border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Headline column */}
            <div className="lg:col-span-7">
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
                  onClick={scrollToArticles}
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  Explore articles
                  <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => selectTopic("all")}
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-pale active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  Browse all topics
                </button>
              </div>

              <p className="mt-6 text-sm text-wise-mute">
                For education only. Always talk to a qualified clinician about your own health.
              </p>
            </div>

            {/* Signature interactive card */}
            <div className="lg:col-span-5">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -top-4 -right-3 w-24 h-24 rounded-full bg-wise-green -z-0 hidden sm:block"
                />
                <div className="relative rounded-[24px] bg-wise-canvas border border-wise-ink p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4 mb-1">
                    <div>
                      <h2 className="text-xl font-semibold tracking-[-0.02em] text-wise-ink">
                        Medication safety check
                      </h2>
                      <p className="text-sm text-wise-mute mt-1">
                        Four quick questions before you take or prescribe a medicine.
                      </p>
                    </div>
                    <div className="shrink-0 rounded-full bg-wise-green-pale px-3 py-1 text-sm font-semibold text-wise-positive-deep whitespace-nowrap">
                      {completed} of {SAFETY_STEPS.length}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {SAFETY_STEPS.map((step, idx) => {
                      const isChecked = checked[idx];
                      return (
                        <button
                          key={step.label}
                          type="button"
                          onClick={() =>
                            setChecked((prev) => prev.map((val, i) => (i === idx ? !val : val)))
                          }
                          aria-pressed={isChecked}
                          className={`w-full flex items-start gap-3 rounded-[16px] p-3.5 text-left transition-colors cursor-pointer ${
                            isChecked
                              ? "bg-wise-green-pale"
                              : "bg-wise-sage hover:bg-wise-green-pale/60"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                              isChecked
                                ? "bg-wise-green border-wise-ink text-wise-ink"
                                : "bg-wise-canvas border-wise-ink/30 text-transparent"
                            }`}
                          >
                            <Check size={14} strokeWidth={3} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-wise-ink">
                              {step.label}
                            </span>
                            <span className="block text-xs text-wise-body mt-0.5">{step.desc}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 pt-4 border-t border-wise-ink/10 flex items-center justify-between gap-3">
                    <span className="text-xs text-wise-mute">Tap each item to mark it done.</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-wise-ink px-3 py-1 text-xs font-semibold text-wise-green">
                      {completed === SAFETY_STEPS.length ? "Review complete" : "Keep going"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stat strip */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: String(sortedPosts.length), label: "Evidence-based guides" },
              { value: String(TOPICS.length), label: "Care topics covered" },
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

      {/* ===== Topics band (white canvas) ===== */}
      <section id="topics" className="bg-wise-canvas py-14 sm:py-16 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
                Browse by care topic
              </h2>
              <p className="mt-3 text-base sm:text-lg text-wise-body">
                Pick a topic to filter the library and go straight to relevant guides.
              </p>
            </div>
            {activeTopic !== "all" && (
              <button
                onClick={() => setActiveTopic("all")}
                className="inline-flex items-center gap-1 self-start sm:self-auto text-sm font-semibold text-wise-ink-deep hover:text-wise-positive-deep transition-colors cursor-pointer"
              >
                Show all topics <ArrowUpRight size={14} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOPICS.map((topic) => {
              const count = sortedPosts.filter((post) => topicMatches(post, topic)).length;
              const isActive = activeTopic === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => selectTopic(isActive ? "all" : topic.id)}
                  className={`group text-left rounded-[24px] p-6 transition-all cursor-pointer min-h-[164px] flex flex-col justify-between ${
                    topic.dark
                      ? "bg-wise-ink text-wise-green hover:bg-wise-ink-deep"
                      : isActive
                      ? "bg-wise-green-pale text-wise-ink"
                      : "bg-wise-sage text-wise-ink hover:bg-wise-green-pale"
                  }`}
                >
                  <div>
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full mb-4 ${
                        topic.dark
                          ? "bg-wise-green text-wise-ink"
                          : isActive
                          ? "bg-wise-green text-wise-ink"
                          : "bg-wise-canvas text-wise-ink"
                      }`}
                    >
                      {topic.icon}
                    </div>
                    <h3 className="text-lg font-semibold tracking-[-0.01em]">{topic.name}</h3>
                    <p
                      className={`text-sm mt-1 leading-relaxed ${
                        topic.dark ? "text-wise-sage/80" : "text-wise-body"
                      }`}
                    >
                      {topic.desc}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm font-semibold">
                    <span className={topic.dark ? "text-wise-green" : "text-wise-ink-deep"}>
                      {count} {count === 1 ? "guide" : "guides"}
                    </span>
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* ===== Pharma Tools band (white canvas) ===== */}
      <section
        id="pharma-tools"
        className="bg-wise-canvas border-t border-wise-ink/10 py-14 sm:py-16 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-wise-sage px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
                <span className="w-2 h-2 rounded-full bg-wise-positive" />
                Pharma tools
              </div>
              <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
                Calculators and measuring tools
              </h2>
              <p className="mt-3 text-base sm:text-lg text-wise-body">
                Free, fast tools for pharmaceutical calculations, powder flow, solutions, and
                clinical practice. Most run fully in your browser.
              </p>
            </div>
            <span className="text-sm font-medium text-wise-mute whitespace-nowrap">
              {PHARMA_TOOLS.length} tools
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("/pharma/arogya-kundali")}
            className="w-full mb-6 text-left rounded-[24px] border border-wise-ink/10 bg-wise-sage hover:bg-wise-green-pale p-5 sm:p-6 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between cursor-pointer group"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                <Leaf size={22} />
              </span>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-wise-ink-deep">
                  New assessment tool
                </span>
                <h3 className="mt-1 text-lg sm:text-xl font-semibold tracking-[-0.01em] text-wise-ink">
                  Ayurvedic Arogya Kundali – Patient Dosha Analysis
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-wise-body max-w-2xl">
                  A 30-question Tridosha screening for Prakriti and Vikriti. Instant results,
                  private to your browser.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-wise-ink-deep">
              Open assessment
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          <PharmaToolsGrid onNavigate={onNavigate} />

          <p className="mt-6 text-sm text-wise-mute">
            For education and lab use. Always check units and follow local guidelines before you
            use a result in practice.
          </p>
        </div>
      </section>

      {/* ===== Articles band (sage canvas) ===== */}
      <section ref={articlesRef} id="articles" className="bg-wise-sage py-14 sm:py-16 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
                <span className="w-2 h-2 rounded-full bg-wise-positive" />
                {activeTopicObj ? activeTopicObj.name : "All topics"}
              </div>
              <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
                {activeTopicObj ? `${activeTopicObj.name} guides` : "Latest in pharma"}
              </h2>
              <p className="mt-2 text-base text-wise-body">
                Clear, referenced, and written for real-world practice.
              </p>
            </div>
            <span className="text-sm font-medium text-wise-mute">
              {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
            </span>
          </div>

          {trimmedQuery && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-wise-canvas px-4 py-3">
              <span className="text-sm text-wise-body">
                Search results for <span className="font-semibold text-wise-ink">"{trimmedQuery}"</span>
              </span>
              {onClearSearch && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="text-sm font-semibold text-wise-ink-deep hover:text-wise-positive-deep underline underline-offset-4 cursor-pointer"
                >
                  Clear search
                </button>
              )}
            </div>
          )}

          {/* Filter pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              type="button"
              onClick={() => setActiveTopic("all")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTopic === "all"
                  ? "bg-wise-ink text-wise-green"
                  : "bg-wise-canvas text-wise-ink hover:bg-wise-green-pale"
              }`}
            >
              All
            </button>
            {TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveTopic(topic.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  activeTopic === topic.id
                    ? "bg-wise-ink text-wise-green"
                    : "bg-wise-canvas text-wise-ink hover:bg-wise-green-pale"
                }`}
              >
                {topic.name}
              </button>
            ))}
          </div>

          {filteredPosts.length === 0 ? (
            <div className="rounded-[24px] bg-wise-canvas p-10 text-center">
              <h3 className="text-xl font-semibold text-wise-ink">
                {trimmedQuery ? "No matching guides" : "Guides are on the way"}
              </h3>
              <p className="mt-2 text-sm text-wise-body">
                {trimmedQuery
                  ? "No pharma articles match your search. Try another keyword or clear the search."
                  : "No articles in this topic yet. Try another topic or view all articles."}
              </p>
              <button
                onClick={() => {
                  setActiveTopic("all");
                  onClearSearch?.();
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-[24px] bg-wise-green px-5 py-2.5 text-sm font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer"
              >
                View all articles <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <>
              {/* Featured article card */}
              {featuredPost && (
                <article className="rounded-[24px] bg-wise-canvas overflow-hidden mb-6 grid grid-cols-1 lg:grid-cols-12">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/pharma/${featuredPost.slug}`)}
                    className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto min-h-[260px] bg-wise-green-pale overflow-hidden cursor-pointer group text-left"
                    aria-label={`Read ${featuredPost.title}`}
                  >
                    <img
                      src={featuredPost.featuredImage}
                      alt={featuredPost.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      loading="lazy"
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-wise-green px-3 py-1 text-xs font-bold uppercase tracking-wider text-wise-ink">
                      Featured guide
                    </span>
                  </button>

                  <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-wise-mute mb-3">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} />
                          {formatDate(featuredPost.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} />
                          {featuredPost.readingTime} min read
                        </span>
                      </div>
                      <h3
                        onClick={() => onNavigate(`/pharma/${featuredPost.slug}`)}
                        className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[32px] leading-[1.1] text-wise-ink hover:text-wise-ink-deep cursor-pointer transition-colors"
                      >
                        {featuredPost.title}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-wise-body">
                        {featuredPost.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {featuredPost.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-wise-sage px-3 py-1 text-xs font-medium text-wise-ink-deep"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/pharma/${featuredPost.slug}`)}
                        className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                      >
                        Read the guide <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              )}

              {/* Remaining articles */}
              {gridPosts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {gridPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="group rounded-[24px] bg-wise-canvas p-5 flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate(`/pharma/${post.slug}`)}
                        className="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-wise-green-pale mb-5 cursor-pointer"
                        aria-label={`Read ${post.title}`}
                      >
                        <img
                          src={post.featuredImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          loading="lazy"
                        />
                      </button>

                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-wise-mute mb-2.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} />
                          {formatDate(post.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} />
                          {post.readingTime} min read
                        </span>
                      </div>

                      <h3
                        onClick={() => onNavigate(`/pharma/${post.slug}`)}
                        className="text-lg font-semibold tracking-[-0.01em] leading-snug text-wise-ink group-hover:text-wise-ink-deep cursor-pointer transition-colors"
                      >
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-wise-body line-clamp-3 flex-1">
                        {post.description}
                      </p>

                      <div className="mt-4 pt-4 border-t border-wise-ink/10 flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-wise-sage px-2.5 py-0.5 text-xs font-medium text-wise-ink-deep"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/pharma/${post.slug}`)}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-wise-ink hover:text-wise-positive-deep transition-colors cursor-pointer"
                      >
                        Read article
                        <ArrowRight
                          size={15}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ===== Dark band (ink canvas, lime type) ===== */}
      <section className="bg-wise-ink text-wise-sage py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-ink-deep px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-green mb-5">
              <span className="w-2 h-2 rounded-full bg-wise-green" />
              Our standard
            </div>
            <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[44px] leading-[1.04] text-wise-green">
              Health information you can actually use.
            </h2>
            <p className="mt-5 text-base sm:text-lg leading-[1.6] text-wise-sage/85 max-w-xl">
              Every guide explains the why, shows clear steps, and keeps clinical facts separate
              from opinion. No hype, no hidden promotions, no vague claims.
            </p>
            <button
              type="button"
              onClick={scrollToArticles}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
            >
              Back to the library <ArrowRight size={18} />
            </button>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[24px] border border-wise-green/25 bg-wise-ink-deep p-6 sm:p-7">
              <div className="flex items-center gap-2 text-wise-green font-semibold mb-3">
                <ShieldCheck size={20} />
                Medical disclaimer
              </div>
              <p className="text-sm leading-relaxed text-wise-sage/85">
                The articles on this page are for general education. They do not replace a
                consultation, diagnosis, or prescription from a qualified doctor or pharmacist.
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-wise-sage/85">
                {[
                  "Never start, stop, or change a medicine on your own.",
                  "Doses depend on the person, condition, and local guidance.",
                  "For emergencies, contact your local emergency service at once.",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <ChevronRight size={16} className="mt-0.5 shrink-0 text-wise-green" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Newsletter band (white canvas with sage card) ===== */}
      <section className="bg-wise-canvas py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="rounded-[24px] bg-wise-sage p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[36px] leading-[1.08] text-wise-ink">
                One clear health brief, once a week.
              </h2>
              <p className="mt-3 text-base text-wise-body max-w-xl">
                New pharma guides, medicine safety notes, and public health explainers. No spam.
                Unsubscribe at any time.
              </p>
            </div>

            <div className="lg:col-span-5">
              {subscribeState === "done" ? (
                <div className="rounded-[24px] bg-wise-canvas p-5 flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  <div>
                    <p className="font-semibold text-wise-ink">You are subscribed.</p>
                    <p className="text-sm text-wise-body mt-0.5">
                      The next health brief will arrive in your inbox.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-3">
                  <label htmlFor="pharma-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="pharma-newsletter-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subscribeState === "error") setSubscribeState("idle");
                    }}
                    className="w-full rounded-[12px] bg-wise-canvas border border-wise-ink px-4 py-3 text-base text-wise-ink placeholder:text-wise-mute focus:outline-none focus:ring-4 focus:ring-wise-green/60"
                    required
                  />
                  <button
                    type="submit"
                    disabled={subscribeState === "loading"}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                  >
                    {subscribeState === "loading" ? "Subscribing..." : "Subscribe to the brief"}
                  </button>
                  {subscribeState === "error" && (
                    <p className="text-sm font-medium text-wise-negative-deep">
                      Please enter a valid email address and try again.
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
