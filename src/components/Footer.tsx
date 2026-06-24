import React from "react";
import { Terminal, Mail, Github, Twitter, Heart } from "lucide-react";

interface FooterProps {
  onNavigate: (path: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="app-footer" className="bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
                
                { name: "Privacy Policy", path: "/privacy-policy" },
                { name: "Terms of Service", path: "/terms" },
                { name: "Disclaimer policy", path: "/disclaimer" }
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
