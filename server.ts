import express from "express";
import path from "path";
import fs from "fs";
import matter from "gray-matter";
import { marked } from "marked";
import { createServer as createViteServer } from "vite";
import compression from "compression";
import { PHARMA_CALCULATORS } from "./src/lib/pharmaCalculators";

interface Post {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  updated: string;
  author: string;
  featuredImage: string;
  tags: string[];
  featured: boolean;
  readingTime: number;
  contentHtml?: string;
  summary: string;
}

const app = express();
const PORT = 3000;
const __dirname = path.resolve();

// Performance: Enable gzip compression
app.use(compression());

// Parse body json
app.use(express.json());

const CATEGORIES = [
  "nodejs",
  "nextjs",
  "react",
  "javascript",
  "typescript",
  "cybersecurity",
  "devops",
  "ai",
  "databases",
  "system-design",
  "tech-news",
  "pharma"
];

const PHARMA_CATEGORIES = ["pharma"];
const TECH_CATEGORIES = CATEGORIES.filter((c) => !PHARMA_CATEGORIES.includes(c));

const scopeOf = (value: unknown) => (value === "pharma" ? "pharma" : "tech");
const inScope = (post: Post, scope: "tech" | "pharma") =>
  scope === "pharma" ? PHARMA_CATEGORIES.includes(post.category) : !PHARMA_CATEGORIES.includes(post.category);

const CATEGORY_META: Record<string, { title: string; desc: string; icon: string }> = {
  nodejs: { title: "Node.js", desc: "Server-side JavaScript runtime and scalable backend architectures.", icon: "Server" },
  nextjs: { title: "Next.js", desc: "Production grade React framework for static & dynamic web experiences.", icon: "Layers" },
  react: { title: "React", desc: "Modern frontend state management, server components, and dynamic UI paradigms.", icon: "Code" },
  javascript: { title: "JavaScript", desc: "Core language features, event loops, async execution, and modern specifications.", icon: "Cpu" },
  typescript: { title: "TypeScript", desc: "Type safety, compile-time validation, and advanced pattern designs.", icon: "ShieldAlert" },
  cybersecurity: { title: "Cybersecurity", desc: "OWASP vulnerability mitigations, encryption standards, and threat analysis.", icon: "Lock" },
  devops: { title: "DevOps", desc: "Containerization, CI/CD automation pipelines, Linux terminals, and scaling.", icon: "Terminal" },
  ai: { title: "AI", desc: "Integrating Large Language Models, generative agents, and machine learning structures.", icon: "Brain" },
  databases: { title: "Databases", desc: "Query optimizations, caching stores, indexing depth, and transaction rules.", icon: "Database" },
  "system-design": { title: "System Design", desc: "Horizontal scaling, CDNs, distributed streaming, and fault tolerance.", icon: "Globe" },
  "tech-news": { title: "Tech News", desc: "Industry changes, security incidents, product releases, and open source trends.", icon: "Compass" },
  pharma: { title: "Pharma & Healthcare", desc: "Clinical pharmacy, pharmacology, medicine safety, public health, and healthcare technology guides.", icon: "Pill" }
};

// Mock subscribers list for organic newsletter
const subscribersFile = path.join(__dirname, "subscribers.json");
let subscribers: string[] = [];
if (fs.existsSync(subscribersFile)) {
  try {
    subscribers = JSON.parse(fs.readFileSync(subscribersFile, "utf-8"));
  } catch (e) {
    subscribers = [];
  }
}

// Memory Cache for posts
let cachedPosts: Post[] = [];

// Load and parse all Markdown files from content folders
function loadPosts(): Post[] {
  const posts: Post[] = [];
  const contentDir = path.join(__dirname, "public", "content");

  if (!fs.existsSync(contentDir)) {
    fs.mkdirSync(contentDir, { recursive: true });
  }

  CATEGORIES.forEach((category) => {
    const categoryDir = path.join(contentDir, category);
    if (!fs.existsSync(categoryDir)) {
      fs.mkdirSync(categoryDir, { recursive: true });
      return;
    }

    const files = fs.readdirSync(categoryDir);
    files.forEach((file) => {
      if (!file.endsWith(".md")) return;
      const filePath = path.join(categoryDir, file);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      
      const { data, content } = matter(fileContent);
      const slug = file.replace(/\.md$/, "");

      // Word count / 200 for reading time
      const wordCount = content.split(/\s+/).filter(Boolean).length;
      const readingTime = Math.max(1, Math.ceil(wordCount / 200));

      // Render markdown to HTML
      const contentHtml = marked.parse(content) as string;

      posts.push({
        slug,
        title: data.title || "Untitled Article",
        description: data.description || "",
        category,
        date: data.date || new Date().toISOString().split("T")[0],
        updated: data.updated || data.date || new Date().toISOString().split("T")[0],
        author: data.author || "Bhagyoday Jadhav",
        featuredImage: data.featuredImage || "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1200",
        tags: Array.isArray(data.tags) ? data.tags : [],
        featured: !!data.featured,
        readingTime,
        contentHtml,
        summary: content.substring(0, 180).replace(/[#*`_]/g, "") + "..."
      });
    });
  });

  // Sort by date descending
  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// Initial cache populate
cachedPosts = loadPosts();

// Watch content directories in dev mode to flush cache
if (process.env.NODE_ENV !== "production") {
  setInterval(() => {
    cachedPosts = loadPosts();
  }, 5000); // Poll/reload files every 5s in development for seamless hot reloading!
}

// API: Get posts for one isolated section (tech by default, pharma on request)
app.get("/api/posts", (req, res) => {
  const scope = scopeOf(req.query.scope);
  // Return post list without html to keep response size optimal
  const list = cachedPosts
    .filter((p) => inScope(p, scope))
    .map(({ contentHtml, ...rest }) => rest);
  res.json(list);
});

// API: Get post by category and slug
app.get("/api/posts/:category/:slug", (req, res) => {
  const { category, slug } = req.params;
  const postIndex = cachedPosts.findIndex(
    (p) => p.category === category && p.slug === slug
  );

  if (postIndex === -1) {
    return res.status(404).json({ error: "Article not found" });
  }

  const post = cachedPosts[postIndex];

  // Isolation: previous, next and related stay inside the same category.
  const siblings = cachedPosts.filter((p) => p.category === post.category);
  const siblingIndex = siblings.findIndex((p) => p.slug === post.slug);

  const previous = siblingIndex < siblings.length - 1 ? {
    title: siblings[siblingIndex + 1].title,
    category: siblings[siblingIndex + 1].category,
    slug: siblings[siblingIndex + 1].slug,
  } : null;

  const next = siblingIndex > 0 ? {
    title: siblings[siblingIndex - 1].title,
    category: siblings[siblingIndex - 1].category,
    slug: siblings[siblingIndex - 1].slug,
  } : null;

  const related = siblings
    .filter((p) => p.slug !== slug)
    .slice(0, 3)
    .map(({ contentHtml, ...rest }) => rest);

  res.json({
    post,
    previous,
    next,
    related
  });
});

// API: Get categories count and description for one isolated section
app.get("/api/categories", (req, res) => {
  const scope = scopeOf(req.query.scope);
  const slugs = scope === "pharma" ? PHARMA_CATEGORIES : TECH_CATEGORIES;
  const list = slugs.map((slug) => {
    const meta = CATEGORY_META[slug] || { title: slug, desc: "", icon: "Code" };
    const count = cachedPosts.filter((p) => p.category === slug).length;
    return {
      slug,
      ...meta,
      count
    };
  });
  res.json(list);
});

// API: Search and Filters
app.get("/api/search", (req, res) => {
  const q = (req.query.q as string || "").toLowerCase();
  const category = req.query.category as string || "";
  const tag = req.query.tag as string || "";
  const scope = scopeOf(req.query.scope);

  let results = cachedPosts.filter((p) => inScope(p, scope));

  if (category) {
    results = results.filter((p) => p.category === category);
  }

  if (tag) {
    results = results.filter((p) => p.tags.includes(tag));
  }

  if (q) {
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        (p.contentHtml && p.contentHtml.toLowerCase().includes(q))
    );
  }

  res.json(results.map(({ contentHtml, ...rest }) => rest));
});

// API: Newsletter subscribe
app.post("/api/newsletter/subscribe", (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  if (!subscribers.includes(email)) {
    subscribers.push(email);
    try {
      fs.writeFileSync(subscribersFile, JSON.stringify(subscribers, null, 2));
    } catch (e) {
      console.error("Failed to persist subscriber", e);
    }
  }

  res.json({ success: true, message: "Thank you for subscribing!" });
});

// SEO: robots.txt
app.get("/robots.txt", (req, res) => {
  res.type("text/plain");
  res.send(`User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://tech.bmjapps.in/sitemap.xml
`);
});

// SEO: sitemap.xml
app.get("/sitemap.xml", (req, res) => {
  res.type("application/xml");
  
  const siteUrl = "https://tech.bmjapps.in";
  const now = new Date().toISOString();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Main Pages -->
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}/categories</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${siteUrl}/authors</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${siteUrl}/about</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${siteUrl}/contact</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${siteUrl}/privacy-policy</loc>
    <lastmod>${now}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${siteUrl}/terms</loc>
    <lastmod>${now}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${siteUrl}/disclaimer</loc>
    <lastmod>${now}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>`;

  // Pharma tools and faculty profiles
  xml += `
  <url>
    <loc>${siteUrl}/pharma/arogya-kundali</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${siteUrl}/pharma/cone-angle-calculator</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;

  // Pharma calculator pages
  PHARMA_CALCULATORS.forEach((calc) => {
    xml += `
  <url>
    <loc>${siteUrl}/pharma/${calc.slug}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
  });

  // Categories sitemap
  CATEGORIES.forEach((cat) => {
    xml += `
  <url>
    <loc>${siteUrl}/${cat}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  });

  // Articles sitemap
  cachedPosts.forEach((post) => {
    xml += `
  <url>
    <loc>${siteUrl}/${post.category}/${post.slug}</loc>
    <lastmod>${new Date(post.updated).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>`;
  });

  xml += `\n</urlset>`;
  res.send(xml);
});

// SEO: Dynamic RSS Feed (feed.xml)
app.get("/feed.xml", (req, res) => {
  res.type("application/xml");
  
  const siteUrl = "https://tech.bmjapps.in";
  const now = new Date().toUTCString();

  let rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>tech.bmjapps.in</title>
  <link>${siteUrl}</link>
  <description>Production-ready, SEO-optimized technical blog for software engineers, developers, and AI enthusiasts.</description>
  <language>en-us</language>
  <lastBuildDate>${now}</lastBuildDate>
  <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />`;

  cachedPosts.filter((post) => inScope(post, "tech")).forEach((post) => {
    const postUrl = `${siteUrl}/${post.category}/${post.slug}`;
    const escapedDesc = post.description
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const escapedTitle = post.title
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    rss += `
  <item>
    <title>${escapedTitle}</title>
    <link>${postUrl}</link>
    <guid>${postUrl}</guid>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <description>${escapedDesc}</description>
    <category>${post.category}</category>
  </item>`;
  });

  rss += `\n</channel>\n</rss>`;
  res.send(rss);
});

// Setup dev server with Vite, or static bundle for production
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    
    // Security: Add HTTP headers
    app.use((req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      next();
    });

    // Performance: Set cache headers for static assets
    app.use(express.static(distPath, {
      maxAge: '1y',
      immutable: true,
      setHeaders: (res, filePath) => {
        // Never cache the app shell, service worker, or manifest.
        if (
          filePath.endsWith('.html') ||
          filePath.endsWith('sw.js') ||
          filePath.endsWith('site.webmanifest')
        ) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      }
    }));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start();
