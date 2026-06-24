import React, { useState } from "react";
import { Terminal, Mail, Github, Twitter, Heart } from "lucide-react";

interface FooterProps {
  onNavigate: (path: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; message: string }>({
    type: "idle",
    message: ""
  });

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus({ type: "loading", message: "" });
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: "success", message: data.message });
        setEmail("");
      } else {
        setStatus({ type: "error", message: data.error || "Subscription failed." });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Network connection error." });
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer id="app-footer" className="bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Pitch */}
          <div className="col-span-1 md:col-span-1 space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("/")}>
              <div className="p-1.5 bg-indigo-600 rounded-md text-white transition-colors shadow-sm shadow-indigo-600/20">
                <Terminal size={16} />
              </div>
              <span className="font-sans font-bold tracking-tight text-lg text-zinc-900 dark:text-white">
                BMJ<span className="text-indigo-600 dark:text-indigo-400 font-extrabold font-mono italic">.Tech</span>
              </span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              An engineering-first, high-performance blog dedicated to sharing scalable architectures, compiler updates, cybersecurity hardening guides, and modern dev stacks.
            </p>
            <div className="flex space-x-3 text-zinc-400 dark:text-zinc-500">
              <a href="https://github.com/bmjapps" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Github size={18} />
              </a>
              <a href="https://twitter.com/bmjapps" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Twitter size={18} />
              </a>
              <a href="mailto:bmjapps.in@gmail.com" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Quick categories navigation */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
              Trending Topics
            </h3>
            <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              {["nodejs", "nextjs", "react", "cybersecurity", "devops", "ai"].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => onNavigate(`/${cat}`)}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors capitalize cursor-pointer"
                  >
                    {cat === "nodejs" ? "Node.js" : cat === "nextjs" ? "Next.js" : cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful site links */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
              Resources
            </h3>
            <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              {[
                { name: "About Author", path: "/about" },
                { name: "Contact & Feedbacks", path: "/contact" },
                { name: "Sitemap index", path: "/sitemap.xml", external: true },
                { name: "RSS Syndicate Feed", path: "/feed.xml", external: true },
                { name: "Privacy Policy", path: "/privacy-policy" },
                { name: "Terms of Service", path: "/terms" },
                { name: "Disclaimer policy", path: "/disclaimer" },
                { name: "404 Error Page (Test)", path: "/simulated-404-error-page-test" },
                { name: "500 Server Error (Test)", path: "/500" }
              ].map((link) => (
                <li key={link.name}>
                  {link.external ? (
                    <a
                      href={link.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <button
                      onClick={() => onNavigate(link.path)}
                      className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                    >
                      {link.name}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
              Newsletter
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Get raw engineering guidelines, system design summaries, and security tips directly to your inbox. No spam.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                placeholder="developer@workplace.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={status.type === "loading"}
                className="w-full px-3 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-md font-semibold transition cursor-pointer disabled:opacity-50 shadow-sm shadow-indigo-600/10"
              >
                {status.type === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
              {status.message && (
                <p className={`text-xs ${status.type === "success" ? "text-green-600" : "text-red-600"}`}>
                  {status.message}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Footer Base */}
        <div className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400 dark:text-zinc-500">
          <div>
            &copy; {currentYear} tech.bmjapps.in. Hosted globally. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            Engineered with <Heart size={10} className="text-red-500 fill-current" /> for the modern dev ecosystem.
          </div>
        </div>
      </div>
    </footer>
  );
}
