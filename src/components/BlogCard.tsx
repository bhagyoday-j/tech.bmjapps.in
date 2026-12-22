import React from "react";
import { Post } from "../types";
import { Clock, Calendar, ArrowRight } from "lucide-react";

interface BlogCardProps {
  key?: React.Key;
  post: Post;
  onClick: () => void;
  onTagClick?: (tag: string) => void;
}

export default function BlogCard({ post, onClick, onTagClick }: BlogCardProps) {
  return (
    <article className="group flex flex-col bg-white dark:bg-sentry-ink border border-sentry-cloud dark:border-sentry-hairline rounded-[12px] overflow-hidden hover:border-sentry-violet-mid dark:hover:border-sentry-violet-mid transition-colors duration-200">
      {/* Featured image */}
      <div
        className="relative aspect-video w-full overflow-hidden bg-sentry-faint cursor-pointer"
        onClick={onClick}
      >
        <img
          src={post.featuredImage}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          loading="lazy"
        />
        <span className="absolute top-3 left-3 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.25px] bg-sentry-night text-white rounded-[4px] font-ui">
          {post.category === "nodejs" ? "Node.js" : post.category === "nextjs" ? "Next.js" : post.category}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Metadata */}
          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.25px] font-code text-zinc-500 dark:text-sentry-muted">
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {new Date(post.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {post.readingTime} min read
            </span>
          </div>

          {/* Title */}
          <h3
            className="font-ui text-lg font-semibold tracking-[-0.01em] leading-snug text-sentry-ink dark:text-white group-hover:text-sentry-violet-deep dark:group-hover:text-sentry-lime transition-colors line-clamp-2 cursor-pointer"
            onClick={onClick}
          >
            {post.title}
          </h3>

          {/* Description */}
          <p className="text-sm text-zinc-600 dark:text-sentry-muted line-clamp-3 leading-[1.65]">
            {post.description}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-sentry-cloud dark:border-sentry-hairline space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTagClick) onTagClick(tag);
                }}
                className="font-code text-[11px] px-2 py-0.5 bg-zinc-100 hover:bg-sentry-violet-deep hover:text-white dark:bg-sentry-faint dark:hover:bg-sentry-violet-deep dark:text-sentry-muted dark:hover:text-white rounded-[4px] transition-colors cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.2px] font-ui text-sentry-violet-deep dark:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Read Article
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </article>
  );
}
