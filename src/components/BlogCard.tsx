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
    <article 
      className="group flex flex-col bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Featured Image Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 cursor-pointer" onClick={onClick}>
        <img
          src={post.featuredImage}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Category Pill floating */}
        <span 
          className="absolute top-3 left-3 px-2.5 py-1 text-xs font-bold uppercase tracking-wider bg-indigo-600 text-white rounded-md shadow-md shadow-indigo-600/20"
        >
          {post.category === "nodejs" ? "Node.js" : post.category === "nextjs" ? "Next.js" : post.category}
        </span>
      </div>

      {/* Content Space */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Metadata */}
          <div className="flex items-center gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {new Date(post.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={13} />
              {post.readingTime} min read
            </span>
          </div>

          {/* Heading */}
          <h3 
            className="text-lg font-sans font-bold tracking-tight text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 cursor-pointer"
            onClick={onClick}
          >
            {post.title}
          </h3>

          {/* Short description */}
          <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
            {post.description}
          </p>
        </div>

        {/* Footer info: tags & CTA */}
        <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTagClick) onTagClick(tag);
                }}
                className="text-xs font-mono px-2 py-0.5 bg-zinc-100 hover:bg-indigo-100 dark:bg-zinc-800/50 dark:hover:bg-indigo-950/40 text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md transition cursor-pointer border border-transparent dark:hover:border-indigo-500/30"
              >
                #{tag}
              </button>
            ))}
          </div>

          {/* CTA Link */}
          <button
            onClick={onClick}
            className="inline-flex items-center gap-1 text-sm font-sans font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition cursor-pointer"
          >
            Read Article
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </article>
  );
}
