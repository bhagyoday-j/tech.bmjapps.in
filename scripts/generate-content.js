import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import { marked } from "marked";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");

const CATEGORIES = [
  "nodejs", "nextjs", "react", "javascript", "typescript",
  "cybersecurity", "devops", "ai", "databases", "system-design", "tech-news", "pharma"
];

const PHARMA_CATEGORIES = ["pharma"];
const TECH_CATEGORIES = CATEGORIES.filter((c) => !PHARMA_CATEGORIES.includes(c));

const CATEGORY_META = {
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

function loadPosts() {
  const posts = [];
  const contentDir = path.join(root, "public", "content");

  CATEGORIES.forEach((category) => {
    const categoryDir = path.join(contentDir, category);
    if (!fs.existsSync(categoryDir)) return;

    const files = fs.readdirSync(categoryDir);
    files.forEach((file) => {
      if (!file.endsWith(".md")) return;
      const filePath = path.join(categoryDir, file);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);
      const slug = file.replace(/\.md$/, "");
      const wordCount = content.split(/\s+/).filter(Boolean).length;
      const readingTime = Math.max(1, Math.ceil(wordCount / 200));
      const contentHtml = marked.parse(content);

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

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function writeCategoryFile(dataDir, filename, posts, slugs) {
  const categories = slugs.map((slug) => {
    const meta = CATEGORY_META[slug] || { title: slug, desc: "", icon: "Code" };
    const count = posts.filter((p) => p.category === slug).length;
    return { slug, ...meta, count };
  });
  fs.writeFileSync(path.join(dataDir, filename), JSON.stringify(categories));
  console.log(`Generated ${filename} (${categories.length} categories)`);
}

function buildMeta(posts, post) {
  // Isolation: previous, next and related stay inside the same category.
  const siblings = posts.filter((p) => p.category === post.category);
  const idx = siblings.findIndex((p) => p.slug === post.slug);

  const previous = idx < siblings.length - 1 ? {
    title: siblings[idx + 1].title,
    category: siblings[idx + 1].category,
    slug: siblings[idx + 1].slug,
  } : null;

  const next = idx > 0 ? {
    title: siblings[idx - 1].title,
    category: siblings[idx - 1].category,
    slug: siblings[idx - 1].slug,
  } : null;

  const related = siblings
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3)
    .map(({ contentHtml, ...rest }) => rest);

  return { previous, next, related };
}

function generate() {
  const posts = loadPosts();
  const dataDir = path.join(root, "public", "data");
  const postsDir = path.join(dataDir, "posts");

  if (posts.length === 0) {
    console.log("No posts found, skipping content generation.");
    return;
  }

  if (fs.existsSync(dataDir)) {
    fs.rmSync(dataDir, { recursive: true });
  }
  fs.mkdirSync(postsDir, { recursive: true });

  const techPosts = posts.filter((p) => !PHARMA_CATEGORIES.includes(p.category));
  const pharmaPosts = posts.filter((p) => PHARMA_CATEGORIES.includes(p.category));

  const techList = techPosts.map(({ contentHtml, ...rest }) => rest);
  const pharmaList = pharmaPosts.map(({ contentHtml, ...rest }) => rest);
  fs.writeFileSync(path.join(dataDir, "posts.json"), JSON.stringify(techList));
  console.log(`Generated posts.json (${techList.length} tech posts)`);
  fs.writeFileSync(path.join(dataDir, "posts-pharma.json"), JSON.stringify(pharmaList));
  console.log(`Generated posts-pharma.json (${pharmaList.length} pharma posts)`);

  writeCategoryFile(dataDir, "categories.json", techPosts, TECH_CATEGORIES);
  writeCategoryFile(dataDir, "categories-pharma.json", pharmaPosts, PHARMA_CATEGORIES);

  posts.forEach((post) => {
    const { previous, next, related } = buildMeta(posts, post);
    const postDir = path.join(postsDir, post.category);
    if (!fs.existsSync(postDir)) {
      fs.mkdirSync(postDir, { recursive: true });
    }

    fs.writeFileSync(
      path.join(postDir, `${post.slug}.json`),
      JSON.stringify({ post, previous, next, related })
    );
  });

  console.log(`Generated ${posts.length} individual post files`);
}

generate();
