import React, { useState, useEffect } from "react";
import { 
  BookOpen, Clock, Calendar, ArrowRight, ArrowLeft, 
  Search, Terminal, Share2, Twitter, Github, Mail, 
  Copy, Check, ChevronRight, ChevronDown, Bookmark, ArrowUpRight,
  TrendingUp, Compass, Sparkles, Filter, Database, Brain, Lock, Server, Layers, Globe, Code, Cpu, ShieldAlert, Pill
} from "lucide-react";

import { Post, Category, Author } from "./types";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BlogCard from "./components/BlogCard";
import PharmaHub from "./components/pharma/PharmaHub";
import PharmaTools from "./components/pharma/PharmaTools";
import PharmaArticles from "./components/pharma/PharmaArticles";
import PharmaArticle from "./components/pharma/PharmaArticle";
import ConeAngleCalculator from "./components/pharma/ConeAngleCalculator";
import ProfessorProfile from "./components/pharma/ProfessorProfile";
import PharmaCalculator from "./components/pharma/PharmaCalculator";
import PharmaLogin from "./components/pharma/PharmaLogin";
import PharmaSignup from "./components/pharma/PharmaSignup";
import PharmaAdmin from "./components/pharma/PharmaAdmin";
import PharmaAuthGate from "./components/pharma/PharmaAuthGate";
import ArogyaKundali from "./components/pharma/ArogyaKundali";
import LoginDisabledNotice from "./components/pharma/LoginDisabledNotice";
import { LOGIN_ENABLED } from "./lib/featureFlags";
import { trackEvent, trackPageView } from "./lib/analytics";
import { getPharmaCalculator } from "./lib/pharmaCalculators";
import {
  ApiError,
  StoredSession,
  clearSession,
  fetchCurrentUser,
  loadSession,
  saveSession,
} from "./lib/api";

function applyTheme(darkMode: boolean) {
  document.documentElement.classList.toggle("dark", darkMode);
  document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  document.body.classList.toggle("dark-theme", darkMode);
  localStorage.setItem("theme", darkMode ? "dark" : "light");
}

const FAQS = [
  {
    question: "What is tech.bmjapps.in?",
    answer: "tech.bmjapps.in is a professional, high-performance software engineering publication. We deliver production-ready, zero-fluff blueprints, system design guides, security audits, and framework performance analysis curated specifically for senior software engineers and architects."
  },
  {
    question: "What technology stacks are covered in tech.bmjapps.in guides?",
    answer: "Our technical deep-dives focus on modern, scalable engineering stacks including Next.js 15 (App Router, Metadata, SSG), React 19 (React Compiler, Server Components), TypeScript, high-concurrency Node.js event loops, robust PostgreSQL indexing/optimizations, secure Docker multi-stage deployments, microservice architectures, and secure AI app development using the modern Google Gemini SDK."
  },
  {
    question: "Are the code blueprints on tech.bmjapps.in free to use in commercial projects?",
    answer: "Yes, absolutely. All tutorials, configuration files, schema designs, and helper scripts published on tech.bmjapps.in are open-sourced under standard MIT and Apache 2.0 licenses. You are fully authorized to copy, adapt, and integrate them into production workloads."
  },
  {
    question: "How can I submit content feedback or request a system design topic?",
    answer: "We encourage community collaboration. You can send detailed feedback, system optimization ideas, or editorial requests directly to our core engineering desk at bmjapps.in@gmail.com, or propose adjustments via our open GitHub repository workflows."
  },
  {
    question: "Does tech.bmjapps.in track user behavior or drop analytical cookies?",
    answer: "No, tech.bmjapps.in is dedicated to privacy and speed. We operate as a static engineering hub with zero trackers, zero marketing pixels, and zero analytical cookies. If you choose to subscribe to our newsletter, your email address is encrypted and used exclusively for our engineering updates."
  }
];

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pharmaPosts, setPharmaPosts] = useState<Post[]>([]);
  const [pharmaSearchQuery, setPharmaSearchQuery] = useState("");
  const [session, setSession] = useState<StoredSession | null>(() => loadSession());
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [activePostMeta, setActivePostMeta] = useState<{ previous: any; next: any; related: Post[] } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      // Dark is the application default, including after refresh.
      return true;
    }
    return true;
  });

  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([]);
  const [activeHeadingId, setActiveHeadingId] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [errorSearch, setErrorSearch] = useState("");
  const [isRebooting, setIsRebooting] = useState(false);
  const [rebootLogs, setRebootLogs] = useState<string[]>([]);

  const handleSimulatedReboot = () => {
    setIsRebooting(true);
    setRebootLogs(["[0.00s] SYSTEM CORE: Initiating cluster micro-reboot..."]);
    
    setTimeout(() => {
      setRebootLogs(prev => [...prev, "[0.45s] CACHE MANAGER: Purging dynamic redis pipeline schemas..."]);
    }, 450);

    setTimeout(() => {
      setRebootLogs(prev => [...prev, "[0.90s] ROUTE DISPATCHER: Validating static Express gateways..."]);
    }, 900);

    setTimeout(() => {
      setRebootLogs(prev => [...prev, "[1.35s] SECURE HANDSHAKE: Refreshing credentials & OAuth keys..."]);
    }, 1350);

    setTimeout(() => {
      setRebootLogs(prev => [...prev, "[1.80s] HEALTH MONITOR: Nodes reporting active. Redirecting to home..."]);
    }, 1800);

    setTimeout(() => {
      setIsRebooting(false);
      setRebootLogs([]);
      navigate("/");
    }, 2400);
  };

  const handleErrSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (errorSearch.trim()) {
      trackEvent("search", { search_term: errorSearch.trim(), source: "404" });
      if (currentPath === "/pharma" || currentPath.startsWith("/pharma/")) {
        setPharmaSearchQuery(errorSearch.trim());
        navigate("/pharma/articles");
      } else {
        setSearchQuery(errorSearch);
        navigate("/");
      }
    }
  };

  // Verify a stored pharma session in the background (do not block the page).
  useEffect(() => {
    const stored = loadSession();
    if (!stored) return;
    let cancelled = false;
    fetchCurrentUser(stored.token)
      .then((user) => {
        if (cancelled) return;
        const updated = { token: stored.token, user };
        saveSession(updated);
        setSession(updated);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearSession();
          setSession(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Google Analytics: send a page view on first load and every route change.
  useEffect(() => {
    trackPageView(currentPath);
  }, [currentPath]);

  const toggleDarkMode = () => {
    setDarkMode((current) => {
      const next = !current;
      applyTheme(next);
      return next;
    });
  };

  // Synchronize Dark Mode Class on DocumentElement
  useEffect(() => {
    applyTheme(darkMode);
  }, [darkMode]);

  // Mark pharma routes so the page background matches the pharma theme.
  useEffect(() => {
    const isPharmaRoute = currentPath === "/pharma" || currentPath.startsWith("/pharma/");
    document.documentElement.classList.toggle("pharma-section", isPharmaRoute);
  }, [currentPath]);

  // Sync route with window location
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Custom Navigation Handler
  const navigate = (path: string) => {
    const [pathname, hash] = path.split("#");
    window.history.pushState(null, "", path);
    setCurrentPath(pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
    // Clear search and filters unless explicitly routed to search
    if (pathname !== "/") {
      setSearchQuery("");
      setSelectedTag("");
      setSelectedCategory("");
    }
    if (pathname !== "/pharma/articles") {
      setPharmaSearchQuery("");
    }
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  };

  const handleAuthSuccess = (next: StoredSession) => {
    saveSession(next);
    setSession(next);
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    navigate("/pharma");
  };

  const handleSessionInvalid = () => {
    clearSession();
    setSession(null);
  };

  // Helper: fetch with static JSON fallback
  const fetchJson = async <T,>(apiUrl: string, staticUrl: string): Promise<T | null> => {
    try {
      const res = await fetch(apiUrl);
      if (res.ok) return await res.json();
    } catch {}
    try {
      const fallback = await fetch(staticUrl);
      if (fallback.ok) return await fallback.json();
    } catch {}
    return null;
  };

  // Fetch initial posts and categories
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [postsData, catsData, pharmaPostsData] = await Promise.all([
          fetchJson<any[]>("/api/posts?scope=tech", "/data/posts.json"),
          fetchJson<any[]>("/api/categories?scope=tech", "/data/categories.json"),
          fetchJson<any[]>("/api/posts?scope=pharma", "/data/posts-pharma.json")
        ]);
        // Keep the two sections isolated even if an endpoint returns mixed data.
        if (postsData) setPosts(postsData.filter((p) => p.category !== "pharma"));
        if (catsData) setCategories(catsData.filter((c) => c.slug !== "pharma"));
        if (pharmaPostsData) {
          setPharmaPosts(pharmaPostsData.filter((p) => p.category === "pharma"));
        }
      } catch (err) {
        console.error("Failed to load initial metadata", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetadata();
  }, []);

  // Handle URL changes to load individual post if applicable
  useEffect(() => {
    const segments = currentPath.split("/").filter(Boolean);
    
    // Static pharma tool and account pages are not articles.
    const isStaticPharmaTool =
      currentPath === "/pharma/cone-angle-calculator" ||
      currentPath === "/pharma/arogya-kundali" ||
      (segments[0] === "pharma" && segments.length === 2 && !!getPharmaCalculator(segments[1]));
    const isPharmaAuthPage =
      segments[0] === "pharma" &&
      segments.length === 2 &&
      ["login", "signup", "admin"].includes(segments[1]);

    // Check if matching /[category]/[slug]
    if (segments.length === 2 && segments[0] !== "categories" && !isStaticPharmaTool && !isPharmaAuthPage) {
      const [category, slug] = segments;
      const fetchFullPost = async () => {
        setLoading(true);
        try {
          const data = await fetchJson<{
            post: Post; previous: any; next: any; related: Post[]
          }>(`/api/posts/${category}/${slug}`, `/data/posts/${category}/${slug}.json`);
          const isPharmaCategory = category === "pharma";
          const sameSection = !!data &&
            (isPharmaCategory ? data.post.category === "pharma" : data.post.category !== "pharma");
          if (data && sameSection) {
            const sameCategory = (item: any) =>
              item && item.category === data.post.category ? item : null;
            setActivePost(data.post);
            setActivePostMeta({
              previous: sameCategory(data.previous),
              next: sameCategory(data.next),
              related: (data.related || []).filter(
                (p: Post) => p.category === data.post.category
              )
            });
          } else {
            setActivePost(null);
            setActivePostMeta(null);
          }
        } catch (err) {
          console.error("Failed to fetch full article", err);
          setActivePost(null);
        } finally {
          setLoading(false);
        }
      };
      fetchFullPost();
    } else {
      setActivePost(null);
      setActivePostMeta(null);
    }
  }, [currentPath]);

  // Code Highlight + Table of Contents Generation
  useEffect(() => {
    if (activePost && activePost.contentHtml) {
      // Small timeout to guarantee DOM is loaded
      const timer = setTimeout(() => {
        highlightAndAddCopyButtons();
        generateTOC();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activePost]);

  // Scroll spy to highlight active Heading inside Table of Contents
  useEffect(() => {
    if (headings.length === 0) return;

    const handleScroll = () => {
      const headingElements = headings.map(h => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
      let currentActiveId = "";
      
      for (const el of headingElements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 120) {
          currentActiveId = el.id;
        }
      }
      
      if (currentActiveId) {
        setActiveHeadingId(currentActiveId);
      } else if (headings.length > 0) {
        setActiveHeadingId(headings[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headings]);

  // Generate Technical SEO Schema injection & On-Page Meta Tag synchronization
  useEffect(() => {
    // 1. Dynamic On-Page SEO meta and title updating
    const segments = currentPath.split("/").filter(Boolean);
    const origin = typeof window !== "undefined" ? window.location.origin : "https://tech.bmjapps.in";
    const canonicalUrl = `${origin}${currentPath}`;

    // Base SEO targets
    let title = "Pharmaceutical Calculations for Standardization of Dosage Form";
    let description = "tech.bmjapps.in delivers expert, zero-slop production-ready programming tutorials, system design guidelines, database deep-dives, and modern software engineering tech news for professional developers.";
    let keywords = "tech news, programming, software engineering, system design, web development, coding tutorials, Next.js 15, React 19, Node.js event loop, database indexing, docker deployment, clean architecture";
    let ogImage = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=630&q=80";

    const isSpecial = (s: string) => [ "categories", "about", "contact", "privacy-policy", "terms", "disclaimer" ].includes(s);

    const toolSlug = segments[0] === "pharma" && segments.length === 2 ? segments[1] : "";
    const calculatorDef = toolSlug ? getPharmaCalculator(toolSlug) : undefined;

    if (currentPath === "/pharma/login") {
      title = "Pharma Login | Pharmaceutical Calculations for Standardization of Dosage Form";
      description = "Log in to your pharma account at tech.bmjapps.in/pharma.";
      keywords = "pharma login, pharmacy account, pharma tools";
    } else if (currentPath === "/pharma/signup") {
      title = "Pharma Sign Up | Pharmaceutical Calculations for Standardization of Dosage Form";
      description = "Create a pharma account at tech.bmjapps.in/pharma.";
      keywords = "pharma signup, pharmacy account, pharma tools";
    } else if (currentPath === "/pharma/admin") {
      title = "Pharma Admin Panel | Pharmaceutical Calculations for Standardization of Dosage Form";
      description = "Admin view of registered pharma users.";
      keywords = "pharma admin, registered users";
    } else if (currentPath === "/pharma/prof/n-g-sutar") {
      title = "Developed by Dr. Nitin G. Sutar | Pharmaceutical Calculations for Standardization of Dosage Form";
      description = "Developed by Dr. Nitin G. Sutar, Sanjivani College of Pharmaceutical Education and Research, Kopargaon.";
      keywords = "Dr. Nitin G. Sutar, Sanjivani College of Pharmaceutical Education and Research, Kopargaon";
      ogImage = "https://tech.bmjapps.in/images/n-g-sutar.png";
    } else if (calculatorDef) {
      title = `${calculatorDef.name} | Pharmaceutical Calculations for Standardization of Dosage Form`;
      description = calculatorDef.description;
      keywords = `${calculatorDef.name.toLowerCase()}, pharma calculator, pharmacy calculator, ${calculatorDef.category.toLowerCase()}, pharma tools, tech.bmjapps.in`;
      ogImage = "https://tech.bmjapps.in/images/pharma/pharma-tools-hero.png";
    } else if (currentPath === "/pharma/arogya-kundali") {
      title = "Ayurvedic Arogya Kundali | Patient Dosha Analysis | tech.bmjapps.in";
      description = "Ayurvedic Arogya Kundali is a free questionnaire-based Tridosha assessment for Vata, Pitta and Kapha. Instant Prakriti and Vikriti screening for Ayurvedic practitioners and students.";
      keywords = "ayurvedic arogya kundali, tridosha assessment, prakriti, vikriti, vata pitta kapha, ayurveda questionnaire, dosha analysis";
      ogImage = "https://tech.bmjapps.in/images/pharma/arogya-kundali-doshas.png";
    } else if (currentPath === "/pharma/cone-angle-calculator") {
      title = "Angle of Repose Calculator | Pharmaceutical Calculations for Standardization of Dosage Form";
      description = "Measure the angle of repose of a powder cone from a camera image or photo. Get the cone angle, height, and diameter from the analysis server.";
      keywords = "angle of repose calculator, powder cone angle, powder flow, pharmaceutical powder, cone angle, pharma tools";
      ogImage = "https://tech.bmjapps.in/images/pharma/pharma-tools-hero.png";
    } else if (currentPath === "/500") {
      title = "500 Core Engine Interrupted | tech.bmjapps.in Runtime Error";
      description = "The requested core node encountered an unhandled runtime exception or stack overflow error.";
    } else if (segments.length === 1) {
      const page = segments[0];
      if (page === "categories") {
        title = "Technical Directories & Stacks | tech.bmjapps.in Programming Guides";
        description = "Browse system design directories, backend blueprints, React frameworks, security policies, and DevOps tutorials.";
        keywords = "programming, tech directories, tech news, system design categories, web development modules";
      } else if (page === "about") {
        title = "About tech.bmjapps.in | Zero-Slop Professional Software Engineering Guides";
        description = "tech.bmjapps.in is a highly specialized developer-first blog and tech news platform dedicated to real-world, production-ready system architecture.";
        keywords = "about tech.bmjapps.in, tech news platform, software engineering standards, team, programming values";
      } else if (page === "contact") {
        title = "Contact Editorial Desk | tech.bmjapps.in System Inquiries";
        description = "Get in touch with tech.bmjapps.in editors for corrections, system design tutorials, advertising, or technical auditing proposals.";
        keywords = "contact tech blog, editorial desk, support, programming feedback, tech news tips";
      } else if (page === "pharma") {
        title = "Pharmaceutical Calculations for Standardization of Dosage Form";
        description = "Clear, practical guides on pharmacy, pharmacology, medicine safety, public health, vaccines, and digital health for students, pharmacists, and clinicians.";
        keywords = "pharma, pharmacy, medicine, healthcare, pharmacology, medication safety, antibiotics, vaccines, digital health, public health";
      } else if (isSpecial(page)) {
        title = `${page.charAt(0).toUpperCase() + page.slice(1).replace("-", " ")} | tech.bmjapps.in Guidelines`;
        description = `Official legal guidelines, terms, or privacy directives for tech.bmjapps.in engineering hub.`;
      } else {
        // Must be a category page
        const catMeta = categories.find(c => c.slug === page);
        if (catMeta) {
          title = `${catMeta.title} Tutorials & Tech News | tech.bmjapps.in Blueprints`;
          description = catMeta.description || `In-depth technical guides, blueprints, performance tuning, and development news for ${catMeta.title}.`;
          keywords = `tech news, programming, ${catMeta.title}, ${catMeta.title} tutorial, development blueprints, ${keywords}`;
        } else if (!loading) {
          // 404
          title = "404 Node Not Resolved | tech.bmjapps.in Router Error";
          description = "The requested URI path could not be resolved by our core system routing tables.";
        }
      }
    } else if (segments.length === 2) {
      if (activePost) {
        const isPharmaPost = activePost.category === "pharma";
        title = isPharmaPost
          ? `${activePost.title} | Pharmaceutical Calculations for Standardization of Dosage Form`
          : `${activePost.title} | tech.bmjapps.in Guides & Programming News`;
        description = activePost.description;
        keywords = isPharmaPost
          ? `${activePost.tags.join(", ")}, pharma, pharmacy, medicine, healthcare, public health`
          : `${activePost.tags.join(", ")}, tech news, programming, software blueprints, ${keywords}`;
        if (activePost.featuredImage) {
          ogImage = activePost.featuredImage;
        }
      } else if (!loading) {
        title = "404 Node Not Resolved | tech.bmjapps.in Router Error";
        description = "The requested URI path could not be resolved by our core system routing tables.";
      }
    } else if (segments.length > 2 && !loading) {
      title = "404 Node Not Resolved | tech.bmjapps.in Router Error";
      description = "The requested URI path could not be resolved by our core system routing tables.";
    }

    // Apply titles & head tags
    document.title = title;

    const updateMeta = (nameOrProp: string, value: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${nameOrProp}"]` : `meta[name="${nameOrProp}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        if (isProperty) {
          el.setAttribute("property", nameOrProp);
        } else {
          el.setAttribute("name", nameOrProp);
        }
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };

    updateMeta("description", description);
    updateMeta("keywords", keywords);
    
    // OG Meta tags
    updateMeta("og:title", title, true);
    updateMeta("og:description", description, true);
    updateMeta("og:image", ogImage, true);
    updateMeta("og:url", canonicalUrl, true);
    updateMeta("og:type", segments.length === 2 && activePost ? "article" : "website", true);

    // Twitter Card Meta tags
    updateMeta("twitter:title", title);
    updateMeta("twitter:description", description);
    updateMeta("twitter:image", ogImage);
    updateMeta("twitter:url", canonicalUrl);

    // Link canonical
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);


    // 2. Organization & Website Schema (Always injected)
    injectSchema("seo-org-schema", {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "tech.bmjapps.in",
      "url": "https://tech.bmjapps.in",
      "logo": "https://tech.bmjapps.in/logo.png",
      "sameAs": [
        "https://twitter.com/bmjapps",
        "https://github.com/bmjapps"
      ]
    });

    injectSchema("seo-website-schema", {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "tech.bmjapps.in",
      "url": "https://tech.bmjapps.in",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://tech.bmjapps.in/?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    });

    // 3. FAQ Schema - Dynamically generated with the exact JSON-LD FAQPage structure requested
    injectSchema("seo-faq-schema", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `<p>${faq.answer}</p>`
        }
      }))
    });

    // 3b. Profile Page Schema
    if (currentPath === "/pharma/prof/n-g-sutar") {
      injectSchema("seo-person-schema", {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "Dr. Nitin G. Sutar",
        "image": "https://tech.bmjapps.in/images/n-g-sutar.png",
        "worksFor": {
          "@type": "CollegeOrUniversity",
          "name": "Sanjivani College of Pharmaceutical Education and Research, Kopargaon"
        },
        "url": "https://tech.bmjapps.in/pharma/prof/n-g-sutar"
      });
    } else {
      removeSchema("seo-person-schema");
    }

    // 3c. Calculator tool schema
    const schemaCalculator =
      segments[0] === "pharma" && segments.length === 2
        ? getPharmaCalculator(segments[1])
        : undefined;
    if (schemaCalculator) {
      injectSchema("seo-calculator-schema", {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": schemaCalculator.name,
        "description": schemaCalculator.description,
        "applicationCategory": "HealthApplication",
        "operatingSystem": "Any",
        "url": `https://tech.bmjapps.in/pharma/${schemaCalculator.slug}`,
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
        "publisher": {
          "@type": "Organization",
          "name": "tech.bmjapps.in",
          "url": "https://tech.bmjapps.in"
        }
      });
    } else {
      removeSchema("seo-calculator-schema");
    }

    // 4. Article Page & Breadcrumb Schema
    if (activePost) {
      injectSchema("seo-article-schema", {
        "@context": "https://schema.org",
        "@type": activePost.category === "pharma" ? "MedicalWebPage" : "TechArticle",
        "headline": activePost.title,
        "description": activePost.description,
        "image": activePost.featuredImage,
        "datePublished": activePost.date,
        "dateModified": activePost.updated,
        "author": {
          "@type": "Person",
          "name": activePost.author,
          "url": "https://tech.bmjapps.in/authors"
        },
        "publisher": {
          "@type": "Organization",
          "name": "tech.bmjapps.in",
          "logo": {
            "@type": "ImageObject",
            "url": "https://tech.bmjapps.in/logo.png"
          }
        },
        "dependencies": activePost.category,
        "proficiencyLevel": "Advanced"
      });

      injectSchema("seo-breadcrumb-schema", {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://tech.bmjapps.in"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": activePost.category,
            "item": `https://tech.bmjapps.in/${activePost.category}`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": activePost.title,
            "item": `https://tech.bmjapps.in/${activePost.category}/${activePost.slug}`
          }
        ]
      });
    } else {
      // Clear page specific schemas
      removeSchema("seo-article-schema");
      removeSchema("seo-breadcrumb-schema");
    }
  }, [currentPath, activePost, categories, loading]);

  const injectSchema = (id: string, schemaObj: any) => {
    let script = document.getElementById(id) as HTMLScriptElement;
    if (!script) {
      script = document.createElement("script");
      script.id = id;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.innerText = JSON.stringify(schemaObj);
  };

  const removeSchema = (id: string) => {
    const script = document.getElementById(id);
    if (script) script.remove();
  };

  // Parsing Code Blocks inside raw HTML container
  const highlightAndAddCopyButtons = () => {
    const container = document.getElementById("article-content");
    if (!container) return;

    const preElements = container.getElementsByTagName("pre");
    for (let i = 0; i < preElements.length; i++) {
      const pre = preElements[i];
      if (pre.getAttribute("data-processed") === "true") continue;
      pre.setAttribute("data-processed", "true");

      const code = pre.getElementsByTagName("code")[0];
      if (!code) continue;

      let lang = "code";
      const classes = Array.from(code.classList);
      const langClass = classes.find((c) => c.startsWith("language-"));
      if (langClass) {
        lang = langClass.replace("language-", "");
      }

      const rawCode = code.innerText;

      // Dynamic custom syntax highlighting (RegEx matching token classes)
      let highlightedText = rawCode
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      highlightedText = highlightedText
        .replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, '<span class="token comment">$1</span>')
        .replace(/(["'`])(.*?)\1/g, '<span class="token string">$1$2$1</span>')
        .replace(/\b(const|let|var|function|return|import|export|from|async|await|try|catch|if|else|for|while|class|extends|new|interface|type|default|from)\b/g, '<span class="token keyword">$1</span>')
        .replace(/\b(true|false|null|undefined)\b/g, '<span class="token boolean">$1</span>')
        .replace(/\b(\d+)\b/g, '<span class="token number">$1</span>')
        .replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="token function">$1</span>');

      const lines = highlightedText.split("\n");
      const formattedLines = lines.map((line, idx) => {
        if (idx === lines.length - 1 && line === "") return "";
        return `<div><span class="code-line-number">${idx + 1}</span>${line || " "}</div>`;
      }).join("");

      code.innerHTML = formattedLines;

      // Wrap pre inside terminal console mockup
      const wrapper = document.createElement("div");
      wrapper.className = "rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-950 overflow-hidden my-6 shadow-md";

      const header = document.createElement("div");
      header.className = "code-block-header";
      
      const langSpan = document.createElement("span");
      langSpan.className = "uppercase tracking-wider font-semibold text-[10px]";
      langSpan.innerText = lang;

      const copyBtn = document.createElement("button");
      copyBtn.className = "flex items-center gap-1 hover:text-white transition duration-200 cursor-pointer text-[10px]";
      copyBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
        <span>Copy</span>
      `;

      copyBtn.onclick = () => {
        navigator.clipboard.writeText(rawCode).then(() => {
          copyBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-400"><path d="M20 6 9 17l-5-5"/></svg>
            <span class="text-emerald-400 font-bold">Copied!</span>
          `;
          setTimeout(() => {
            copyBtn.innerHTML = `
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <span>Copy</span>
            `;
          }, 2000);
        });
      };

      header.appendChild(langSpan);
      header.appendChild(copyBtn);

      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);
      
      pre.className = "p-4 m-0 bg-transparent border-none rounded-none shadow-none text-zinc-300";
    }
  };

  // Generate dynamic table of contents headings list
  const generateTOC = () => {
    const container = document.getElementById("article-content");
    if (!container) return;

    const headingEls = container.querySelectorAll("h2, h3");
    const extracted = Array.from(headingEls).map((el, index) => {
      const id = `heading-${index}`;
      el.id = id;
      return {
        id,
        text: (el as HTMLElement).innerText,
        level: el.tagName === "H2" ? 2 : 3
      };
    });
    setHeadings(extracted);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    trackEvent("share", { method: "copy_link", content_path: currentPath });
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Get active category icon
  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case "nodejs": return <Server size={20} />;
      case "nextjs": return <Layers size={20} />;
      case "react": return <Code size={20} />;
      case "javascript": return <Cpu size={20} />;
      case "typescript": return <ShieldAlert size={20} />;
      case "cybersecurity": return <Lock size={20} />;
      case "devops": return <Terminal size={20} />;
      case "ai": return <Brain size={20} />;
      case "databases": return <Database size={20} />;
      case "system-design": return <Globe size={20} />;
      case "tech-news": return <Compass size={20} />;
      case "pharma": return <Pill size={20} />;
      default: return <BookOpen size={20} />;
    }
  };

  // --- RENDERING VIEWS ---

  // Category Pages /:category
  const segments = currentPath.split("/").filter(Boolean);
  const isCategoryPage = segments.length === 1 && ![ "categories", "about", "contact", "privacy-policy", "terms", "disclaimer", "500", "pharma" ].includes(segments[0]);
  const isPharmaPath = currentPath === "/pharma" || currentPath.startsWith("/pharma/");
  const isPharmaToolsPath = currentPath === "/pharma/tools";
  const isPharmaArticlesPath = currentPath === "/pharma/articles";
  const isCalculatorPath = currentPath === "/pharma/cone-angle-calculator";
  const isProfilePath = currentPath === "/pharma/prof/n-g-sutar";
  const isPharmaAuthPath = ["/pharma/login", "/pharma/signup", "/pharma/admin"].includes(currentPath);
  const isArogyaKundaliPath = currentPath === "/pharma/arogya-kundali";
  const activePharmaCalculator =
    segments[0] === "pharma" && segments.length === 2
      ? getPharmaCalculator(segments[1])
      : undefined;
  const activeCategorySlug = isCategoryPage ? segments[0] : "";
  const activeCategoryMeta = categories.find(c => c.slug === activeCategorySlug);

  const is500 = currentPath === "/500";
  let is404 = false;

  if (!loading && !is500) {
    if (segments.length === 0) {
      is404 = false;
    } else if (segments.length === 1) {
      const s = segments[0];
      const isSpecial = [ "categories", "about", "contact", "privacy-policy", "terms", "disclaimer", "pharma" ].includes(s);
      const isValidCategory = categories.some(c => c.slug === s);
      if (!isSpecial && !isValidCategory) {
        is404 = true;
      }
    } else if (segments.length === 2) {
      const [cat, slug] = segments;
      const isSpecialCategory = ["categories"].includes(cat);
      if (
        !isPharmaToolsPath &&
        !isPharmaArticlesPath &&
        !isCalculatorPath &&
        !isArogyaKundaliPath &&
        !isProfilePath &&
        !isPharmaAuthPath &&
        !activePharmaCalculator &&
        (isSpecialCategory || !activePost)
      ) {
        is404 = true;
      }
    } else if (!isProfilePath) {
      is404 = true;
    }
  }

  // Filtered tech posts based on state (pharma posts never appear here)
  const techPosts = posts.filter((post) => post.category !== "pharma");
  const filteredPosts = techPosts.filter(post => {
    if (post.category === "pharma") return false;
    if (activeCategorySlug && post.category !== activeCategorySlug) return false;
    if (selectedCategory && post.category !== selectedCategory) return false;
    if (selectedTag && !post.tags.includes(selectedTag)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const featuredPost = techPosts.find((p) => p.featured);

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Navigation */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onSearch={(q) => {
          trackEvent("search", { search_term: q, source: "navbar" });
          if (isPharmaPath) {
            setPharmaSearchQuery(q);
            navigate("/pharma/articles");
          } else {
            setSearchQuery(q);
            setSelectedCategory("");
            setSelectedTag("");
            navigate("/");
          }
        }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        user={session?.user ?? null}
        onLogout={handleLogout}
      />

      {/* Main Content Box */}
      <main className="flex-grow">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-9 h-9 border-[3px] border-sentry-violet dark:border-sentry-lime border-t-transparent dark:border-t-transparent rounded-full animate-spin" />
            <p className="font-code text-[11px] uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted">
              Retrieving articles...
            </p>
          </div>
        ) : is500 ? (
          /* --- 500 INTERNAL SERVER ERROR VIEW (Sentry) --- */
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center space-y-8 select-none">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] text-[11px] font-semibold uppercase tracking-[0.25px] font-code border border-sentry-cloud dark:border-sentry-hairline bg-white dark:bg-sentry-ink text-sentry-violet-deep dark:text-sentry-muted">
              <ShieldAlert size={12} className="text-sentry-pink animate-pulse" />
              <span>Runtime_Exception_Stumped_Node</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-hero font-bold tracking-[-0.03em] text-7xl sm:text-8xl text-sentry-pink">
                500
              </h1>
              <h2 className="font-hero font-bold tracking-[-0.01em] text-2xl sm:text-4xl text-sentry-ink dark:text-white">
                Core Engine Interrupted
              </h2>
              <p className="text-zinc-600 dark:text-sentry-muted max-w-lg mx-auto text-base leading-[1.8]">
                An unhandled runtime error occurred on the application thread. The server-side environment encountered a segmentation fault or database connection pooling timeout.
              </p>
            </div>

            {/* Terminal log output */}
            <div className="max-w-2xl mx-auto text-left rounded-[12px] border border-sentry-hairline bg-sentry-night p-5 overflow-x-auto font-code text-[12px] text-sentry-muted">
              <div className="flex items-center justify-between border-b border-sentry-hairline pb-2.5 mb-3 text-[10px] uppercase font-semibold text-sentry-muted tracking-[0.25px]">
                <span>Console Stack Trace</span>
                <span className="text-sentry-pink animate-pulse">● Critical_Error</span>
              </div>
              <div className="space-y-1.5">
                <p className="text-sentry-pink font-bold">[FATAL] ReferenceError: process is not defined</p>
                <p className="pl-4">at EngineCluster.resolveRoute (/src/App.tsx:1205:22)</p>
                <p className="pl-4">at DatabaseConnector.fetchMetaData (drizzle-orm:48:11)</p>
                <p className="pl-4">at Express.handleRequest (/server.ts:152:25)</p>
                <p className="text-sentry-violet-mid mt-2">----------------------------------------------------</p>
                {isRebooting ? (
                  <div className="space-y-1 text-sentry-lime font-bold mt-2">
                    {rebootLogs.map((log, lIdx) => (
                      <p key={lIdx}>{log}</p>
                    ))}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-3 h-3 border-2 border-sentry-lime border-t-transparent rounded-full animate-spin" />
                      <span>Re-compiling path buffers...</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sentry-violet-mid mt-2 italic">&gt; Awaiting micro-cluster maintenance...</p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                disabled={isRebooting}
                onClick={handleSimulatedReboot}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-sentry-night text-white dark:bg-white dark:text-sentry-night disabled:opacity-50 font-ui font-bold uppercase tracking-[0.2px] text-sm rounded-[8px] hover:opacity-90 transition cursor-pointer min-h-[44px]"
              >
                <Cpu size={16} className={isRebooting ? "animate-spin" : ""} />
                {isRebooting ? "Rebooting Cluster..." : "Reboot Server Container"}
              </button>
              <button
                disabled={isRebooting}
                onClick={() => navigate("/")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 border border-sentry-cool dark:border-sentry-hairline text-sentry-ink dark:text-white font-ui font-bold uppercase tracking-[0.2px] text-sm rounded-[8px] hover:bg-zinc-100 dark:hover:bg-sentry-faint transition cursor-pointer min-h-[44px]"
              >
                <ArrowLeft size={16} />
                Return to Safety
              </button>
            </div>
          </div>
        ) : is404 ? (
          /* --- 404 NOT FOUND VIEW (Sentry) --- */
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center space-y-8 select-none">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] text-[11px] font-semibold uppercase tracking-[0.25px] font-code border border-sentry-cloud dark:border-sentry-hairline bg-white dark:bg-sentry-ink text-sentry-violet-deep dark:text-sentry-muted">
              <Compass size={12} />
              <span>Router_Resolution_Failed</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-hero font-bold tracking-[-0.03em] text-7xl sm:text-8xl text-sentry-cool dark:text-sentry-hairline">
                404
              </h1>
              <h2 className="font-hero font-bold tracking-[-0.01em] text-2xl sm:text-4xl text-sentry-ink dark:text-white">
                Requested Node Not Resolved
              </h2>
              <p className="text-zinc-600 dark:text-sentry-muted max-w-md mx-auto text-base leading-[1.8]">
                The requested URI path{" "}
                <code className="px-1.5 py-0.5 bg-zinc-100 dark:bg-sentry-faint rounded-[4px] font-code text-sentry-pink text-sm break-all">
                  {currentPath}
                </code>{" "}
                could not be resolved by our core routing table.
              </p>
            </div>

            {/* Error search bar */}
            <form onSubmit={handleErrSearch} className="max-w-md mx-auto relative flex items-center">
              <Search className="absolute left-3.5 text-zinc-400 dark:text-sentry-muted" size={16} />
              <input
                type="text"
                placeholder="Search technical guides..."
                value={errorSearch}
                onChange={(e) => setErrorSearch(e.target.value)}
                className="w-full text-sm pl-10 pr-24 py-3 border border-sentry-cool dark:border-sentry-hairline rounded-[6px] bg-white dark:bg-sentry-ink text-sentry-ink dark:text-white placeholder:text-zinc-400 dark:placeholder:text-sentry-muted focus:outline-none focus:ring-2 focus:ring-[#9dc1f5]"
              />
              <button
                type="submit"
                className="absolute right-1.5 px-4 py-2 bg-sentry-night text-white dark:bg-white dark:text-sentry-night font-ui font-bold uppercase tracking-[0.2px] text-xs rounded-[6px] transition cursor-pointer"
              >
                Search
              </button>
            </form>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => navigate("/")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-sentry-night text-white dark:bg-white dark:text-sentry-night font-ui font-bold uppercase tracking-[0.2px] text-sm rounded-[8px] transition cursor-pointer min-h-[44px]"
              >
                <ArrowLeft size={16} />
                {isPharmaPath ? "Back to Pharma Hub" : "Back to Dashboard"}
              </button>
              <button
                onClick={() => navigate(isPharmaPath ? "/pharma/tools" : "/categories")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 border border-sentry-cool dark:border-sentry-hairline text-sentry-ink dark:text-white font-ui font-bold uppercase tracking-[0.2px] text-sm rounded-[8px] hover:bg-zinc-100 dark:hover:bg-sentry-faint transition cursor-pointer min-h-[44px]"
              >
                <BookOpen size={16} />
                {isPharmaPath ? "Explore Pharma Tools" : "Explore Directories"}
              </button>
            </div>

            {/* Popular stacks shortcut (tech only) */}
            <div className={`pt-8 border-t border-sentry-cloud dark:border-sentry-hairline max-w-xl mx-auto ${isPharmaPath ? "hidden" : ""}`}>
              <span className="font-code text-[11px] font-semibold text-zinc-500 dark:text-sentry-muted block mb-4 uppercase tracking-[0.25px]">
                Or jump to a popular stack
              </span>
              <div className="grid grid-cols-3 gap-3">
                {categories.slice(0, 3).map(cat => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => navigate(`/${cat.slug}`)}
                    className="p-3 border border-sentry-cloud dark:border-sentry-hairline rounded-[10px] bg-white dark:bg-sentry-ink hover:border-sentry-violet-mid cursor-pointer transition text-center space-y-1.5 group"
                  >
                    <span className="text-zinc-500 dark:text-sentry-muted group-hover:text-sentry-violet-deep dark:group-hover:text-sentry-lime transition-colors flex justify-center">
                      {getCategoryIcon(cat.slug)}
                    </span>
                    <span className="text-[10px] font-semibold text-sentry-ink dark:text-sentry-muted group-hover:text-sentry-violet-deep dark:group-hover:text-white transition-colors block uppercase font-code tracking-[0.25px] truncate">
                      {cat.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : segments[0] === "pharma" ? (
          segments.length === 1 ? (
            <PharmaHub posts={pharmaPosts} onNavigate={navigate} />
          ) : currentPath === "/pharma/login" ? (
            <PharmaLogin
              onNavigate={navigate}
              onAuthSuccess={handleAuthSuccess}
              currentUser={session?.user ?? null}
            />
          ) : currentPath === "/pharma/signup" ? (
            <PharmaSignup onNavigate={navigate} onAuthSuccess={handleAuthSuccess} />
          ) : currentPath === "/pharma/admin" ? (
            <PharmaAdmin
              session={session}
              onNavigate={navigate}
              onSessionInvalid={handleSessionInvalid}
            />
          ) : isPharmaToolsPath ? (
            <PharmaTools onNavigate={navigate} />
          ) : isPharmaArticlesPath ? (
            <PharmaArticles
              posts={pharmaPosts}
              onNavigate={navigate}
              searchQuery={pharmaSearchQuery}
              onClearSearch={() => setPharmaSearchQuery("")}
            />
          ) : isArogyaKundaliPath ? (
            <ArogyaKundali onNavigate={navigate} />
          ) : isCalculatorPath ? (
            (session || !LOGIN_ENABLED) ? (
              <ConeAngleCalculator onNavigate={navigate} />
            ) : (
              <PharmaAuthGate currentPath={currentPath} onNavigate={navigate} />
            )
          ) : isProfilePath ? (
            <ProfessorProfile onNavigate={navigate} />
          ) : activePharmaCalculator ? (
            (session || !LOGIN_ENABLED) ? (
              <PharmaCalculator calculator={activePharmaCalculator} onNavigate={navigate} />
            ) : (
              <PharmaAuthGate currentPath={currentPath} onNavigate={navigate} />
            )
          ) : activePost && activePost.category === "pharma" ? (
            (session || !LOGIN_ENABLED) ? (
              <PharmaArticle
                post={activePost}
                meta={activePostMeta}
                onNavigate={navigate}
              />
            ) : (
              <PharmaAuthGate currentPath={currentPath} onNavigate={navigate} />
            )
          ) : null
        ) : activePost ? (
          /* --- ARTICLE DETAIL VIEW (Sentry) --- */
          <article className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 transition-all">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 font-code text-[11px] uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted mb-8 select-none">
              <button onClick={() => navigate("/")} className="hover:text-sentry-ink dark:hover:text-white transition cursor-pointer">Home</button>
              <ChevronRight size={12} />
              <button onClick={() => navigate(`/${activePost.category}`)} className="hover:text-sentry-ink dark:hover:text-white transition uppercase cursor-pointer">
                {activePost.category === "nodejs" ? "Node.js" : activePost.category === "nextjs" ? "Next.js" : activePost.category}
              </button>
              <ChevronRight size={12} />
              <span className="text-zinc-400 dark:text-sentry-violet-mid truncate max-w-[200px] sm:max-w-xs normal-case">{activePost.title}</span>
            </nav>

            {/* Title & Description */}
            <header className="space-y-4 mb-10">
              <div className="font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted">
                Article
              </div>
              <h1 className="font-hero font-bold tracking-[-0.02em] text-3xl sm:text-5xl lg:text-[56px] leading-[1.08] text-sentry-ink dark:text-white">
                {activePost.title}
              </h1>
              <p className="text-lg sm:text-xl leading-[1.75] text-zinc-600 dark:text-sentry-muted font-ui max-w-3xl">
                {activePost.description}
              </p>

              {/* Author & Read info */}
              <div className="flex flex-wrap items-center gap-6 pt-5 text-sm border-b border-sentry-cloud dark:border-sentry-hairline pb-6 text-zinc-500 dark:text-sentry-muted">
                <div>
                  <span className="font-semibold text-sentry-ink dark:text-white">{activePost.author}</span>
                  <span className="text-xs block text-zinc-400 dark:text-sentry-violet-mid">Contributor</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Calendar size={15} />
                  <span>
                    {new Date(activePost.date).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Clock size={15} />
                  <span>{activePost.readingTime} min read</span>
                </div>
              </div>
            </header>

            {/* Featured Image */}
            <div className="w-full aspect-video md:max-h-[480px] rounded-[18px] overflow-hidden mb-10 border border-sentry-cloud dark:border-sentry-hairline bg-sentry-faint">
              <a
                href={activePost.featuredImage}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={activePost.featuredImage}
                  alt={activePost.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1200"; }}
                />
              </a>
            </div>

            {/* Content Sidebar Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-10">
              {/* Left Sidebar (Desktop Sharing) */}
              <div className="lg:col-span-1 hidden lg:block space-y-6 sticky top-24 self-start">
                <div className="p-5 border border-sentry-cloud dark:border-sentry-hairline rounded-[12px] bg-white dark:bg-sentry-ink space-y-4">
                  <h4 className="font-code text-[10px] font-semibold uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted">
                    Spread the word
                  </h4>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        trackEvent("share", { method: "twitter", content_path: currentPath });
                        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(activePost.title)}&url=${encodeURIComponent(window.location.href)}`);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 border border-sentry-cloud dark:border-sentry-hairline hover:bg-zinc-100 dark:hover:bg-sentry-faint rounded-[8px] text-[13px] font-medium text-zinc-600 dark:text-sentry-muted transition cursor-pointer"
                    >
                      <Twitter size={14} />
                      Share
                    </button>
                    <button
                      onClick={handleCopyLink}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 border border-sentry-cloud dark:border-sentry-hairline hover:bg-zinc-100 dark:hover:bg-sentry-faint rounded-[8px] text-[13px] font-medium text-zinc-600 dark:text-sentry-muted transition cursor-pointer"
                    >
                      {copiedLink ? <Check size={14} className="text-sentry-violet-deep dark:text-sentry-lime" /> : <Copy size={14} />}
                      {copiedLink ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Center Main Article text */}
              <div className="lg:col-span-2">
                <div
                  id="article-content"
                  className="markdown-body transition-colors"
                  dangerouslySetInnerHTML={{ __html: activePost.contentHtml || "" }}
                />

                {/* Tags */}
                <div className="flex flex-wrap gap-2 pt-6 mt-10 border-t border-sentry-cloud dark:border-sentry-hairline">
                  {activePost.tags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSelectedTag(tag);
                        navigate("/");
                      }}
                      className="font-code text-xs px-3 py-1 bg-zinc-100 hover:bg-sentry-violet-deep hover:text-white dark:bg-sentry-faint dark:text-sentry-muted dark:hover:bg-sentry-violet-deep dark:hover:text-white rounded-[4px] transition cursor-pointer"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                {/* Mobile share action */}
                <div className="flex sm:hidden justify-between gap-2 mt-8 border border-sentry-cloud dark:border-sentry-hairline p-3 rounded-[8px] bg-white dark:bg-sentry-ink">
                  <span className="text-xs text-zinc-500 dark:text-sentry-muted font-medium py-1">Share this article:</span>
                  <div className="flex gap-2">
                    <button onClick={handleCopyLink} className="p-1 text-zinc-600 dark:text-sentry-muted cursor-pointer">
                      {copiedLink ? <Check size={14} className="text-sentry-violet-deep dark:text-sentry-lime" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Prev / Next navigation */}
                {activePostMeta && (
                  <div className="mt-12 pt-8 border-t border-sentry-cloud dark:border-sentry-hairline grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activePostMeta.previous ? (
                      <button
                        onClick={() => navigate(`/${activePostMeta.previous.category}/${activePostMeta.previous.slug}`)}
                        className="p-4 border border-sentry-cloud dark:border-sentry-hairline hover:border-sentry-violet-mid dark:hover:border-sentry-violet-mid rounded-[12px] text-left transition cursor-pointer"
                      >
                        <span className="font-code text-[10px] text-zinc-500 dark:text-sentry-muted tracking-[0.25px] flex items-center gap-1 uppercase mb-1.5">
                          <ArrowLeft size={10} /> Previous post
                        </span>
                        <span className="text-sm font-ui font-semibold text-sentry-ink dark:text-white line-clamp-1">
                          {activePostMeta.previous.title}
                        </span>
                      </button>
                    ) : <div />}

                    {activePostMeta.next ? (
                      <button
                        onClick={() => navigate(`/${activePostMeta.next.category}/${activePostMeta.next.slug}`)}
                        className="p-4 border border-sentry-cloud dark:border-sentry-hairline hover:border-sentry-violet-mid dark:hover:border-sentry-violet-mid rounded-[12px] text-right transition cursor-pointer"
                      >
                        <span className="font-code text-[10px] text-zinc-500 dark:text-sentry-muted tracking-[0.25px] flex items-center justify-end gap-1 uppercase mb-1.5">
                          Next post <ArrowRight size={10} />
                        </span>
                        <span className="text-sm font-ui font-semibold text-sentry-ink dark:text-white line-clamp-1">
                          {activePostMeta.next.title}
                        </span>
                      </button>
                    ) : <div />}
                  </div>
                )}
              </div>

              {/* Right Sidebar (Table of Contents) */}
              <div className="lg:col-span-1 hidden lg:block sticky top-24 self-start space-y-6">
                {headings.length > 0 && (
                  <div className="border border-sentry-cloud dark:border-sentry-hairline rounded-[12px] p-5 bg-white dark:bg-sentry-ink max-h-[420px] overflow-y-auto">
                    <h3 className="font-code text-[10px] font-semibold uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted mb-4 select-none">
                      On this page
                    </h3>
                    <ul className="space-y-3 font-ui text-sm">
                      {headings.map((heading) => (
                        <li
                          key={heading.id}
                          style={{ paddingLeft: `${(heading.level - 2) * 12}px` }}
                        >
                          <button
                            onClick={() => {
                              document.getElementById(heading.id)?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className={`text-left leading-snug cursor-pointer transition-colors ${
                              activeHeadingId === heading.id
                                ? "text-sentry-violet-deep dark:text-sentry-lime font-semibold border-l-2 border-sentry-violet dark:border-sentry-lime pl-2 -ml-2.5"
                                : "text-zinc-500 dark:text-sentry-muted hover:text-sentry-ink dark:hover:text-white"
                            }`}
                          >
                            {heading.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Related posts */}
            {activePostMeta && activePostMeta.related.length > 0 && (
              <section className="mt-16 pt-12 border-t border-sentry-cloud dark:border-sentry-hairline">
                <div className="font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted mb-2">
                  Keep reading
                </div>
                <h3 className="font-hero font-semibold text-2xl sm:text-[30px] tracking-[-0.01em] text-sentry-ink dark:text-white mb-8">
                  Recommended Reading
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {activePostMeta.related.map(post => (
                    <BlogCard
                      key={post.slug}
                      post={post}
                      onClick={() => navigate(`/${post.category}/${post.slug}`)}
                    />
                  ))}
                </div>
              </section>
            )}
          </article>
        ) : isCategoryPage ? (
          /* --- CATEGORY DETAIL ARCHIVE VIEW (Sentry) --- */
          <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <header className="mb-12 space-y-4 max-w-3xl">
              <div className="font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted">
                Directory
              </div>
              <div className="inline-flex p-3 bg-sentry-ink text-white rounded-[12px] mb-2 border border-sentry-hairline">
                {getCategoryIcon(activeCategorySlug)}
              </div>
              <h1 className="font-hero font-bold tracking-[-0.02em] text-4xl sm:text-5xl lg:text-[60px] leading-[1.05] text-sentry-ink dark:text-white capitalize">
                {activeCategoryMeta?.title || activeCategorySlug}
                <span className="text-sentry-violet dark:text-sentry-lime">.</span>
              </h1>
              <p className="text-lg leading-[1.8] text-zinc-600 dark:text-sentry-muted">
                {activeCategoryMeta?.desc || "A deep collection of technical posts, reviews, and detailed software guides."}
              </p>
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.2px] font-ui text-sentry-violet-deep dark:text-white hover:underline underline-offset-4 transition mt-2 cursor-pointer"
              >
                <ArrowLeft size={14} /> Back to Dashboard
              </button>
            </header>

            {filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map(post => (
                  <BlogCard
                    key={post.slug}
                    post={post}
                    onClick={() => navigate(`/${post.category}/${post.slug}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border border-dashed border-sentry-cloud dark:border-sentry-hairline rounded-[12px]">
                <BookOpen size={44} className="mx-auto text-sentry-cool dark:text-sentry-violet-mid mb-4" />
                <h3 className="text-lg font-hero font-semibold text-sentry-ink dark:text-white">No posts in this category</h3>
                <p className="text-zinc-600 dark:text-sentry-muted text-sm mt-1">We are compiling articles for this tech vertical. Check back soon!</p>
              </div>
            )}
          </div>
        ) : currentPath === "/categories" ? (
          /* --- ALL CATEGORIES PAGE (Sentry) --- */
          <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <header className="mb-12 space-y-4 max-w-3xl">
              <div className="font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted">
                Directory
              </div>
              <h1 className="font-hero font-bold tracking-[-0.02em] text-4xl sm:text-5xl lg:text-[60px] leading-[1.05] text-sentry-ink dark:text-white">
                Technical Directories
              </h1>
              <p className="text-lg leading-[1.8] text-zinc-600 dark:text-sentry-muted">
                Browse our core directories of software engineering tutorials, tools updates, and security checklists.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map(cat => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate(`/${cat.slug}`)}
                  className="p-6 border border-sentry-cloud dark:border-sentry-hairline hover:border-sentry-violet-mid dark:hover:border-sentry-violet-mid rounded-[12px] bg-white dark:bg-sentry-ink cursor-pointer transition-colors flex flex-col justify-between h-48 text-left group"
                >
                  <div className="space-y-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-sentry-ink text-white dark:bg-sentry-night">
                      {getCategoryIcon(cat.slug)}
                    </span>
                    <h3 className="text-xl font-hero font-semibold tracking-[-0.01em] text-sentry-ink dark:text-white group-hover:text-sentry-violet-deep dark:group-hover:text-sentry-lime transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-sentry-muted line-clamp-2 leading-[1.65]">
                      {cat.desc}
                    </p>
                  </div>
                  <div className="font-code text-[11px] font-semibold text-zinc-500 dark:text-sentry-muted group-hover:text-sentry-violet-deep dark:group-hover:text-white flex items-center gap-1 uppercase tracking-[0.25px]">
                    {cat.count} Articles <ArrowRight size={12} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : [ "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer" ].includes(currentPath) ? (
          /* --- LEGAL & INFORMATION PAGES (Sentry) --- */
          <div className="max-w-[840px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <nav className="flex items-center gap-2 font-code text-[11px] uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted mb-8">
              <button onClick={() => navigate("/")} className="hover:text-sentry-ink dark:hover:text-white transition cursor-pointer">Home</button>
              <ChevronRight size={12} />
              <span className="text-zinc-400 dark:text-sentry-violet-mid normal-case">
                {currentPath.replace("/", "").replace("-", " ")}
              </span>
            </nav>
            <article className="markdown-body">
              {currentPath === "/about" && (
                <>
                  <h2>About tech.bmjapps.in</h2>
                  <p>tech.bmjapps.in is a production-grade publication built for systems engineers, developers, cybersecurity professionals, and artificial intelligence developers.</p>
                  <p>Our core focus is delivering highly robust, technically complete guides, devoid of fluff or filler. Every code block is validated, every configuration file tested, and every architectural pattern drawn to promote performance and organic growth.</p>
                  <p>Our system uses a Markdown-based workflow, allowing Bhagyoday Jadhav to push markdown content files and launch tutorials instantly with static optimizations, automatic XML sitemaps, RSS aggregations, and technical SEO schema trees.</p>
                </>
              )}
              {currentPath === "/contact" && (
                <>
                  <h2>Contact & Editorial Requests</h2>
                  <p>Do you have a system design topic, security vulnerability patch, or language compiler deep dive you would like us to analyze? Reach out to our editorial desk.</p>
                  <div className="border border-sentry-cloud dark:border-sentry-hairline p-6 rounded-[12px] bg-zinc-50 dark:bg-sentry-ink my-6 not-prose space-y-4">
                    <p className="font-ui text-sm font-semibold text-sentry-ink dark:text-white">Principal Contact Details</p>
                    <ul className="space-y-2 text-sm text-zinc-600 dark:text-sentry-muted font-code">
                      <li>
                        Email:{" "}
                        <a href="mailto:bmjapps.in@gmail.com" className="font-semibold text-sentry-violet-deep dark:text-sentry-lime hover:underline">
                          bmjapps.in@gmail.com
                        </a>
                      </li>
                    </ul>
                  </div>
                  <p>We aim to review and respond to technical submissions within 48 business hours.</p>
                </>
              )}
              {currentPath === "/privacy-policy" && (
                <>
                  <h2>Privacy Policy</h2>
                  <p>Your privacy is strictly guarded. tech.bmjapps.in operates as a static technical blog. We do not track users, drop third-party analytics cookies, or sell customer profiles.</p>
                  <p>If you subscribe to our newsletter, your email address is securely stored on encrypted servers and is strictly used to send you engineering digests. You can opt-out at any time via the disclaimer link in any email footer.</p>
                </>
              )}
              {currentPath === "/terms" && (
                <>
                  <h2>Terms of Service</h2>
                  <p>All tutorials, architectural diagrams, and configuration codes provided on tech.bmjapps.in are open-sourced under standard MIT or Apache 2.0 licensures.</p>
                  <p>You are free to copy, modify, and distribute our code snippets inside commercial applications with absolute freedom.</p>
                </>
              )}
              {currentPath === "/disclaimer" && (
                <>
                  <h2>Disclaimer</h2>
                  <p>The technical guides and optimization tips offered on tech.bmjapps.in are for educational purposes. Always test your SQL indexes, Docker multi-stage runtimes, and routing scripts inside staging environments before deploying to production workloads.</p>
                  <p>tech.bmjapps.in and its contributors carry zero liability for database leaks or server downtime resulting from code applications.</p>
                </>
              )}
            </article>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.2px] font-ui text-sentry-violet-deep dark:text-white hover:underline underline-offset-4 transition mt-10 cursor-pointer"
            >
              <ArrowLeft size={14} /> Back to Dashboard
            </button>
          </div>
        ) : (
          /* --- HOMEPAGE / DASHBOARD VIEW (Sentry) --- */
          <div>
            {/* Hero Band */}
            <section className="relative overflow-hidden sentry-starfield text-white">
              <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28 relative">
                <img
                  src="/images/sentry-mascot.svg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none select-none hidden lg:block absolute right-4 top-16 w-36 rotate-[6deg]"
                />
                <div className="max-w-4xl space-y-6 relative z-10">
                  <div className="inline-flex items-center gap-2 font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-muted">
                    <span className="inline-block h-2 w-2 rounded-full bg-sentry-lime" />
                    Engineering Journal
                  </div>
                  <h1 className="font-hero font-bold tracking-[-0.02em] text-[44px] sm:text-[60px] lg:text-[84px] leading-[1.02] text-white">
                    Where Software Architects{" "}
                    <span className="inline-block bg-sentry-lime text-sentry-ink rounded-[4px] px-3">
                      Sharpen
                    </span>{" "}
                    Their Craft
                  </h1>
                  <p className="font-ui text-base sm:text-lg leading-[2.0] text-sentry-muted max-w-2xl">
                    Zero AI slop. Absolute production-ready blueprints, performance indexes, and security audits for modern software engineers.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => document.getElementById("latest")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                      className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-white text-sentry-ink px-5 py-3 font-ui text-sm font-bold uppercase tracking-[0.2px] min-h-[44px] hover:bg-sentry-press transition-colors cursor-pointer"
                    >
                      Explore Guides <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/categories")}
                      className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-white/10 text-white px-5 py-3 font-ui text-sm font-bold uppercase tracking-[0.2px] min-h-[44px] hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      Browse Topics
                    </button>
                  </div>
                </div>

                {/* Featured post card */}
                {featuredPost && (
                  <div className="mt-14 lg:mt-20 relative z-10 grid grid-cols-1 lg:grid-cols-12 border border-sentry-hairline rounded-[18px] overflow-hidden bg-sentry-night">
                    <div className="lg:col-span-7 aspect-video lg:aspect-auto min-h-[260px] lg:min-h-[380px] bg-sentry-ink overflow-hidden relative">
                      <img
                        src={featuredPost.featuredImage}
                        alt="Featured Article"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-4 left-4 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.25px] bg-sentry-night text-white rounded-[4px] border border-sentry-hairline font-ui">
                        Featured guide
                      </span>
                    </div>

                    <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <span className="inline-flex items-center gap-2 font-ui text-[13px] font-medium uppercase tracking-[0.2px] text-sentry-lime">
                          <span className="h-1.5 w-1.5 rounded-full bg-sentry-lime" />
                          {featuredPost.category === "nodejs" ? "Node.js" : featuredPost.category === "nextjs" ? "Next.js" : featuredPost.category}
                        </span>
                        <h2
                          onClick={() => navigate(`/${featuredPost.category}/${featuredPost.slug}`)}
                          className="font-ui font-medium text-2xl sm:text-[27px] leading-[1.25] tracking-[-0.01em] text-white hover:text-sentry-lime cursor-pointer transition-colors"
                        >
                          {featuredPost.title}
                        </h2>
                        <p className="text-base leading-[1.8] text-sentry-muted line-clamp-4">
                          {featuredPost.description}
                        </p>
                      </div>

                      <div className="pt-5 border-t border-sentry-hairline flex items-center justify-between gap-4">
                        <div>
                          <span className="block text-sm font-semibold text-white">
                            {featuredPost.author}
                          </span>
                          <span className="block font-code text-[11px] text-sentry-muted mt-0.5">
                            {featuredPost.date}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(`/${featuredPost.category}/${featuredPost.slug}`)}
                          className="inline-flex items-center gap-1.5 font-ui text-[13px] font-bold uppercase tracking-[0.2px] text-white hover:text-sentry-lime transition-colors cursor-pointer"
                        >
                          Read Blueprint <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Quick Tech Categories Grid */}
            <section className="py-16 lg:py-20 border-b border-sentry-cloud dark:border-sentry-hairline">
              <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between gap-4 mb-8">
                  <div>
                    <div className="font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted mb-2">
                      Directory
                    </div>
                    <h2 className="font-hero font-semibold text-2xl sm:text-[30px] leading-[1.2] tracking-[-0.01em] text-sentry-ink dark:text-white">
                      Topics Directory
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-600 dark:text-sentry-muted mt-1">
                      Jump directly to your focus stack.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/categories")}
                    className="hidden sm:inline-flex items-center gap-1.5 font-ui text-[13px] font-bold uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    All Categories <ArrowUpRight size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {categories.slice(0, 6).map(cat => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => navigate(`/${cat.slug}`)}
                      className="p-4 border border-sentry-cloud dark:border-sentry-hairline rounded-[12px] bg-white dark:bg-sentry-ink hover:border-sentry-violet-mid dark:hover:border-sentry-violet-mid cursor-pointer transition-colors flex items-center gap-3 text-left group"
                    >
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-sentry-ink text-white dark:bg-sentry-night">
                        {getCategoryIcon(cat.slug)}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-ui text-sm font-semibold text-sentry-ink dark:text-white group-hover:text-sentry-violet-deep dark:group-hover:text-sentry-lime transition-colors capitalize truncate">
                          {cat.title}
                        </span>
                        <span className="block font-code text-[11px] text-zinc-500 dark:text-sentry-muted mt-0.5">
                          {cat.count} guides
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Main Post Feed Column + Sidebar */}
            <section id="latest" className="py-16 lg:py-24 scroll-mt-16">
              <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Side: Post stream with filters */}
                <div className="lg:col-span-8 space-y-8">
                  {(searchQuery || selectedTag || selectedCategory) && (
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 border border-sentry-cloud dark:border-sentry-hairline rounded-[10px] bg-zinc-50 dark:bg-sentry-ink">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600 dark:text-sentry-muted">
                        <Filter size={15} className="text-sentry-violet dark:text-sentry-lime" />
                        <span>Filtering by:</span>
                        {searchQuery && (
                          <span className="font-code text-[11px] bg-sentry-violet-deep text-white px-2 py-0.5 rounded-[4px]">
                            search: "{searchQuery}"
                          </span>
                        )}
                        {selectedTag && (
                          <span className="font-code text-[11px] bg-sentry-violet-deep text-white px-2 py-0.5 rounded-[4px]">
                            #{selectedTag}
                          </span>
                        )}
                        {selectedCategory && (
                          <span className="font-code text-[11px] bg-sentry-violet-deep text-white px-2 py-0.5 rounded-[4px]">
                            category: {selectedCategory}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedTag("");
                          setSelectedCategory("");
                        }}
                        className="font-ui text-[13px] font-bold uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        Reset filters [X]
                      </button>
                    </div>
                  )}

                  {/* Feed header */}
                  <div className="flex items-end justify-between gap-4 border-b border-sentry-cloud dark:border-sentry-hairline pb-4 select-none">
                    <div>
                      <div className="font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted mb-1">
                        {searchQuery ? "Search" : "Latest"}
                      </div>
                      <h3 className="font-hero font-semibold text-xl sm:text-2xl tracking-[-0.01em] text-sentry-ink dark:text-white">
                        {searchQuery ? "Search Results" : "Latest Engineering Publications"}
                      </h3>
                    </div>
                    <span className="font-code text-[11px] uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted">
                      {filteredPosts.length} posts
                    </span>
                  </div>

                  {/* Post grid */}
                  {filteredPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredPosts.map(post => (
                        <BlogCard
                          key={post.slug}
                          post={post}
                          onClick={() => navigate(`/${post.category}/${post.slug}`)}
                          onTagClick={(tag) => {
                            setSelectedTag(tag);
                            setSelectedCategory("");
                            setSearchQuery("");
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 border border-dashed border-sentry-cloud dark:border-sentry-hairline rounded-[12px]">
                      <BookOpen size={44} className="mx-auto text-sentry-cool dark:text-sentry-violet-mid mb-4" />
                      <h4 className="text-base font-hero font-semibold text-sentry-ink dark:text-white">No matching publications</h4>
                      <p className="text-zinc-600 dark:text-sentry-muted text-sm mt-1">Try resetting search keywords or selecting other categories.</p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedTag("");
                          setSelectedCategory("");
                        }}
                        className="mt-4 px-5 py-2.5 bg-sentry-night text-white dark:bg-white dark:text-sentry-night rounded-[8px] font-ui text-xs font-bold uppercase tracking-[0.2px] transition cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Side: Editorial widgets */}
                <div className="lg:col-span-4 space-y-6 self-start">
                  {/* Learning paths */}
                  <div className="border border-sentry-cloud dark:border-sentry-hairline rounded-[12px] p-5 bg-white dark:bg-sentry-ink space-y-4">
                    <div className="select-none">
                      <div className="font-code text-[10px] font-semibold uppercase tracking-[0.25px] text-zinc-500 dark:text-sentry-muted mb-1">
                        Curated
                      </div>
                      <h3 className="font-hero font-semibold text-lg text-sentry-ink dark:text-white">
                        Learning Paths
                      </h3>
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-sentry-muted leading-[1.65]">
                      Structured curricula to take you from hello-world entry to battle-tested production delivery.
                    </p>

                    <div className="space-y-2 pt-1">
                      {[
                        { title: "Learn Node.js Deeply", cat: "nodejs", desc: "Event loop phases, streams, and C++ bindings.", icon: <Server size={14} /> },
                        { title: "Master Next.js 15 App Router", cat: "nextjs", desc: "Async parameters, edge caches, and layouts.", icon: <Layers size={14} /> },
                        { title: "React 19 Complete Framework", cat: "react", desc: "The compiler, actions hooks, and server modules.", icon: <Code size={14} /> },
                        { title: "DevOps & Production Security", cat: "devops", desc: "Alpine containers, non-root runtimes, and healthchecks.", icon: <Terminal size={14} /> }
                      ].map((path) => (
                        <button
                          key={path.title}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(path.cat);
                            setSearchQuery("");
                            setSelectedTag("");
                            window.scrollTo({ top: 500, behavior: "smooth" });
                          }}
                          className="w-full p-3 border border-transparent rounded-[8px] hover:bg-zinc-50 dark:hover:bg-sentry-faint hover:border-sentry-cloud dark:hover:border-sentry-hairline cursor-pointer transition flex items-start gap-2.5 text-left group"
                        >
                          <span className="mt-0.5 text-sentry-violet-deep dark:text-sentry-muted group-hover:text-sentry-ink dark:group-hover:text-white transition-colors">
                            {path.icon}
                          </span>
                          <span>
                            <span className="text-sm font-ui font-semibold block text-sentry-ink dark:text-white leading-tight">
                              {path.title}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-sentry-muted block mt-1 leading-[1.5]">
                              {path.desc}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hot tags */}
                  <div className="border border-sentry-cloud dark:border-sentry-hairline rounded-[12px] p-5 bg-white dark:bg-sentry-ink space-y-3">
                    <h3 className="font-code text-[10px] font-semibold text-zinc-500 dark:text-sentry-muted uppercase tracking-[0.25px] select-none">
                      Popular Tech Tags
                    </h3>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[ "nodejs", "javascript", "backend", "nextjs", "react", "frontend", "cybersecurity", "owasp", "ai", "typescript", "postgres", "databases", "docker", "devops", "system-design", "architecture", "scalability" ].map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            setSelectedTag(tag);
                            setSelectedCategory("");
                            setSearchQuery("");
                            window.scrollTo({ top: 500, behavior: "smooth" });
                          }}
                          className={`font-code text-[11px] px-2.5 py-1 rounded-[4px] transition cursor-pointer border ${
                            selectedTag === tag
                              ? "bg-sentry-violet-deep border-sentry-violet-deep text-white font-semibold"
                              : "bg-zinc-100 hover:bg-sentry-violet-deep hover:text-white dark:bg-sentry-faint dark:hover:bg-sentry-violet-deep text-zinc-600 dark:text-sentry-muted dark:hover:text-white border-transparent"
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* FAQ schema */}
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": FAQS.map(faq => ({
                      "@type": "Question",
                      "name": faq.question,
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": faq.answer
                      }
                    }))
                  })
                }}
              />
            </section>

            {/* FAQ Accordion Section */}
            <section className="pb-16 lg:pb-24">
              <div className="max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-[18px] border border-sentry-cloud dark:border-sentry-hairline bg-white dark:bg-sentry-ink p-6 sm:p-10">
                  <div className="max-w-3xl mb-8">
                    <div className="inline-flex items-center gap-2 font-ui text-[15px] font-medium uppercase tracking-[0.2px] text-sentry-violet-deep dark:text-sentry-muted mb-3">
                      <Globe size={14} />
                      Technical FAQ
                    </div>
                    <h2 className="font-hero font-bold tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.1] text-sentry-ink dark:text-white">
                      Frequently Asked Questions
                    </h2>
                    <p className="text-base text-zinc-600 dark:text-sentry-muted mt-3 leading-[1.7]">
                      Common inquiries about tech.bmjapps.in tutorials, licensing, technical stacks, and organic editorial standards.
                    </p>
                  </div>

                  <div className="space-y-3 max-w-4xl">
                    {FAQS.map((faq, idx) => {
                      const isOpen = openFaqIndex === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-sentry-cloud dark:border-sentry-hairline rounded-[10px] overflow-hidden bg-white dark:bg-sentry-night/60"
                        >
                          <button
                            onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                            className="w-full flex items-center justify-between gap-4 p-5 text-left font-ui font-semibold text-sm sm:text-base text-sentry-ink dark:text-white hover:text-sentry-violet-deep dark:hover:text-sentry-lime transition-colors cursor-pointer select-none"
                          >
                            <span>{faq.question}</span>
                            <ChevronDown
                              size={18}
                              className={`shrink-0 text-zinc-400 dark:text-sentry-muted transition-transform duration-200 ${isOpen ? "rotate-180 text-sentry-violet-deep dark:text-sentry-lime" : ""}`}
                            />
                          </button>
                          <div
                            className={`transition-all duration-200 ease-in-out overflow-hidden ${
                              isOpen ? "max-h-[500px] border-t border-sentry-cloud dark:border-sentry-hairline" : "max-h-0"
                            }`}
                          >
                            <div className="p-5 text-sm text-zinc-600 dark:text-sentry-muted leading-[1.75] font-ui">
                              {faq.answer}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={navigate}
        currentPath={currentPath}
        user={session?.user ?? null}
        onLogout={handleLogout}
      />
    </div>
  );
}
