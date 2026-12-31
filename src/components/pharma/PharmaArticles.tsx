import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { Post } from "../../types";
import {
  PHARMA_ARTICLES_TOPIC_KEY,
  PHARMA_TOPICS,
  topicMatches,
} from "../../lib/pharmaTopics";

interface PharmaArticlesProps {
  posts: Post[];
  onNavigate: (path: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function readSavedTopic(): string {
  try {
    const saved = window.sessionStorage.getItem(PHARMA_ARTICLES_TOPIC_KEY);
    if (saved && PHARMA_TOPICS.some((topic) => topic.id === saved)) return saved;
  } catch {
    // Ignore storage errors.
  }
  return "all";
}

export default function PharmaArticles({
  posts,
  onNavigate,
  searchQuery = "",
  onClearSearch,
}: PharmaArticlesProps) {
  const [activeTopic, setActiveTopic] = useState<string>(() => readSavedTopic());

  useEffect(() => {
    try {
      window.sessionStorage.removeItem(PHARMA_ARTICLES_TOPIC_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const sortedPosts = useMemo(
    () =>
      [...posts]
        .filter((post) => post.category === "pharma")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [posts]
  );

  const activeTopicObj = PHARMA_TOPICS.find((topic) => topic.id === activeTopic);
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
            {activeTopicObj ? activeTopicObj.name : "All topics"}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="font-display font-black tracking-[-0.03em] text-[34px] leading-[1.02] sm:text-[52px] lg:text-[64px] text-wise-ink">
                {activeTopicObj ? `${activeTopicObj.name} guides` : "Pharma articles"}
              </h1>
              <p className="mt-5 text-lg sm:text-xl leading-[1.55] text-wise-body">
                Clear, referenced, and written for real-world pharmacy practice.
              </p>
            </div>
            <span className="text-sm font-medium text-wise-mute whitespace-nowrap">
              {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
        {trimmedQuery && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-wise-canvas px-4 py-3">
            <span className="text-sm text-wise-body">
              Search results for{" "}
              <span className="font-semibold text-wise-ink">"{trimmedQuery}"</span>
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
          {PHARMA_TOPICS.map((topic) => (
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
            <h2 className="text-xl font-semibold text-wise-ink">
              {trimmedQuery ? "No matching guides" : "Guides are on the way"}
            </h2>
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
                    <h2
                      onClick={() => onNavigate(`/pharma/${featuredPost.slug}`)}
                      className="font-display font-black tracking-[-0.02em] text-2xl sm:text-[32px] leading-[1.1] text-wise-ink hover:text-wise-ink-deep cursor-pointer transition-colors"
                    >
                      {featuredPost.title}
                    </h2>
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

        <p className="mt-8 text-sm text-wise-mute">
          For education only. Always talk to a qualified clinician about your own health.
        </p>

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
