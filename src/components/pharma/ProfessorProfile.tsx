import React from "react";
import { PHARMA_TOOLS } from "../../lib/pharmaCalculators";
import PharmaToolsGrid from "./PharmaToolsGrid";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  ChevronRight,
  FlaskConical,
  Globe,
  GraduationCap,
  ScrollText,
  Sparkles,
  Users,
} from "lucide-react";

interface ProfessorProfileProps {
  onNavigate: (path: string) => void;
}

const PATENTS = [
  {
    count: "01",
    title: "Indian Medical Device Product Patent",
    desc: "A granted product patent for a medical device developed for practical healthcare use.",
  },
  {
    count: "01",
    title: "German Patent",
    desc: "A granted patent from Germany for an original invention.",
  },
  {
    count: "01",
    title: "Russian Patent",
    desc: "A granted patent from Russia for an original invention.",
  },
  {
    count: "05",
    title: "Indian Design Patents",
    desc: "Five granted design patents that protect the form and look of new products.",
  },
];

const FOCUS_AREAS = [
  "Pharmacognosy",
  "Phytochemistry",
  "Natural products",
  "Herbal drug technology",
  "Medical devices",
  "Curriculum design",
];

const RESOURCES = [
  {
    title: "Pharma & Healthcare Guides",
    desc: "Clear, practical articles on pharmacy, pharmacology, medicine safety, public health, and digital health.",
    href: "https://tech.bmjapps.in/pharma/",
    path: "/pharma/",
    cta: "Open the pharma hub",
    icon: <BookOpen size={22} />,
  },
  {
    title: "Angle of Repose Calculator",
    desc: "Use your camera or upload a photo to measure a powder cone angle, height, and diameter.",
    href: "https://tech.bmjapps.in/pharma/cone-angle-calculator",
    path: "/pharma/cone-angle-calculator",
    cta: "Open the calculator",
    icon: <Calculator size={22} />,
  },
];

export default function ProfessorProfile({ onNavigate }: ProfessorProfileProps) {
  const handleInternalLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-wise-sage text-wise-ink font-sans antialiased pb-16">
      {/* ===== Hero band (sage canvas) ===== */}
      <header className="border-b border-wise-ink/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-12 sm:pb-16">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-sm font-medium text-wise-body mb-8"
          >
            <button
              onClick={() => onNavigate("/")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <button
              onClick={() => onNavigate("/pharma")}
              className="hover:text-wise-ink transition-colors cursor-pointer"
            >
              Pharma &amp; Healthcare
            </button>
            <ChevronRight size={14} className="text-wise-mute" />
            <span className="text-wise-mute truncate max-w-[180px] sm:max-w-xs">
              Dr. Nitin G. Sutar
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Text column */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-6">
                <span className="w-2 h-2 rounded-full bg-wise-positive" />
                Faculty profile
              </div>

              <h1 className="font-display font-black tracking-[-0.03em] text-[40px] leading-[0.98] sm:text-[58px] lg:text-[72px] text-wise-ink">
                Dr. Nitin G. Sutar
              </h1>

              <p className="mt-5 text-lg sm:text-xl leading-[1.5] text-wise-body max-w-2xl">
                H.O.D. &amp; Associate Professor (Pharmacognosy)
                <span className="block font-semibold text-wise-ink mt-1">
                  CEO, BOS Chairman
                </span>
              </p>

              <div className="mt-6 flex items-start gap-3 rounded-[16px] bg-wise-canvas p-4 max-w-xl">
                <Building2 size={20} className="shrink-0 mt-0.5 text-wise-positive-deep" />
                <p className="text-sm sm:text-base font-medium leading-relaxed text-wise-ink">
                  Sanjivani College of Pharmaceutical Education and Research, Kopargaon,
                  Maharashtra, India
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("student-resources")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  Student resources
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("about")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-pale active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
                >
                  About Dr. Sutar
                </button>
              </div>
            </div>

            {/* Photo column */}
            <div className="lg:col-span-5">
              <div className="relative max-w-[340px] sm:max-w-[380px] mx-auto lg:ml-auto">
                <div
                  aria-hidden="true"
                  className="absolute -top-4 -left-4 w-28 h-28 rounded-full bg-wise-green -z-0 hidden sm:block"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-5 -right-4 w-20 h-20 rounded-[24px] bg-wise-ink -z-0 hidden sm:block"
                />
                <div className="relative rounded-[24px] bg-wise-canvas p-3 border border-wise-ink">
                  <img
                    src="/images/n-g-sutar.png"
                    alt="Dr. Nitin G. Sutar"
                    className="w-full aspect-square object-cover rounded-[16px] bg-wise-sage"
                  />
                  <div className="mt-3 flex items-center justify-between gap-3 px-2 pb-1">
                    <span className="text-sm font-semibold text-wise-ink">
                      Dr. Nitin G. Sutar
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-wise-green-pale px-3 py-1 text-xs font-semibold text-wise-positive-deep">
                      <BadgeCheck size={13} />
                      Pharmacognosy
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stat strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { value: "20", label: "Years of teaching experience" },
              { value: "8", label: "Granted patents" },
              { value: "04", label: "Published books" },
              { value: "06", label: "International book chapters" },
              { value: "₹4.25 L", label: "Consultancy value across India" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[24px] bg-wise-canvas px-5 py-5">
                <div className="font-display font-black text-3xl sm:text-4xl text-wise-ink tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-wise-mute mt-1.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ===== About band (white canvas) ===== */}
      <section id="about" className="bg-wise-canvas py-14 sm:py-16 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-sage px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
              <span className="w-2 h-2 rounded-full bg-wise-positive" />
              About
            </div>
            <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
              A teacher, leader, and inventor in pharmaceutical science.
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {FOCUS_AREAS.map((area) => (
                <span
                  key={area}
                  className="rounded-full bg-wise-sage px-3.5 py-1.5 text-sm font-medium text-wise-ink-deep"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5 text-base sm:text-lg leading-[1.65] text-wise-body">
            <p>
              Dr. Nitin G. Sutar leads the Department of Pharmacognosy at Sanjivani College of
              Pharmaceutical Education and Research, Kopargaon, as its Head and Associate
              Professor. He brings pharmacognosy and natural product science into the classroom
              with clear examples, strong lab habits, and a focus on real problem solving.
            </p>
            <p>
              As CEO and BOS Chairman, he also works on curriculum design, academic governance,
              and links between the college and industry. This work helps students learn skills
              that matter in modern pharmacy practice and research.
            </p>
            <p>
              Over 20 years of teaching, Dr. Sutar has guided students from first principles
              to research projects. His applied work has produced eight granted patents: an
              Indian medical device product patent, patents in Germany and Russia, and five
              Indian design patents. He has also authored four books, contributed six
              international book chapters, and provided consultancy services worth ₹4.25 lakh
              across India.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-[24px] bg-wise-sage p-5 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                  <GraduationCap size={20} />
                </span>
                <div>
                  <h3 className="font-semibold text-wise-ink">Teaching first</h3>
                  <p className="text-sm leading-relaxed text-wise-body mt-1">
                    20 years in the classroom, lab, and research guidance.
                  </p>
                </div>
              </div>
              <div className="rounded-[24px] bg-wise-sage p-5 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                  <Sparkles size={20} />
                </span>
                <div>
                  <h3 className="font-semibold text-wise-ink">Innovation in practice</h3>
                  <p className="text-sm leading-relaxed text-wise-body mt-1">
                    Patented devices and designs that answer real needs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Positions & experience band (sage canvas) ===== */}
      <section className="bg-wise-sage py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
              Academic position and experience
            </h2>
            <p className="mt-3 text-base sm:text-lg text-wise-body">
              Leadership across teaching, research, and academic governance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="rounded-[24px] bg-wise-canvas p-6 flex flex-col">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-wise-green-pale text-wise-positive-deep mb-4">
                <FlaskConical size={22} />
              </div>
              <h3 className="text-lg font-semibold tracking-[-0.01em] text-wise-ink">
                H.O.D. &amp; Associate Professor (Pharmacognosy)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-wise-body flex-1">
                Leads the Pharmacognosy department at Sanjivani College of Pharmaceutical
                Education and Research, Kopargaon.
              </p>
              <span className="mt-4 inline-flex w-fit items-center rounded-full bg-wise-green px-3 py-1 text-xs font-semibold text-wise-ink">
                Current role
              </span>
            </article>

            <article className="rounded-[24px] bg-wise-canvas p-6 flex flex-col">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-wise-green-pale text-wise-positive-deep mb-4">
                <Briefcase size={22} />
              </div>
              <h3 className="text-lg font-semibold tracking-[-0.01em] text-wise-ink">
                CEO, BOS Chairman
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-wise-body flex-1">
                Guides academic boards, curriculum planning, quality standards, and
                college-industry collaboration.
              </p>
              <span className="mt-4 inline-flex w-fit items-center rounded-full bg-wise-sage px-3 py-1 text-xs font-semibold text-wise-ink-deep">
                Leadership
              </span>
            </article>

            <article className="rounded-[24px] bg-wise-ink p-6 flex flex-col text-wise-sage">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-wise-green text-wise-ink mb-4">
                <GraduationCap size={22} />
              </div>
              <h3 className="text-lg font-semibold tracking-[-0.01em] text-wise-green">
                20 Years of Teaching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-wise-sage/85 flex-1">
                Teaches pharmacognosy and guides student projects, lab work, and research
                methods.
              </p>
              <span className="mt-4 inline-flex w-fit items-center rounded-full bg-wise-ink-deep px-3 py-1 text-xs font-semibold text-wise-green">
                Experience
              </span>
            </article>
          </div>
        </div>
      </section>

      {/* ===== Patents, books & consultancy band (white canvas) ===== */}
      <section className="bg-wise-canvas py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-wise-sage px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
                <span className="w-2 h-2 rounded-full bg-wise-positive" />
                Achievements
              </div>
              <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
                Patents, publications, and consultancy
              </h2>
              <p className="mt-3 text-base sm:text-lg text-wise-body">
                Eight granted patents, four published books, six international book chapters,
                and consultancy work across India.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-wise-green-pale px-4 py-2 text-sm font-semibold text-wise-positive-deep w-fit">
              <Award size={16} />
              All patents granted
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PATENTS.map((patent) => (
              <article key={patent.title} className="rounded-[24px] bg-wise-sage p-6 flex flex-col">
                <div className="font-display font-black text-4xl text-wise-ink tracking-tight">
                  {patent.count}
                </div>
                <h3 className="mt-3 text-base font-semibold leading-snug text-wise-ink">
                  {patent.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-wise-body flex-1">
                  {patent.desc}
                </p>
                <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-wise-green px-3 py-1 text-xs font-semibold text-wise-ink">
                  <BadgeCheck size={13} />
                  Granted
                </span>
              </article>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <article className="rounded-[24px] bg-wise-ink p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 text-wise-sage">
              <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                <BookOpen size={26} />
              </div>
              <div>
                <div className="text-xs font-semibold tracking-[0.12em] uppercase text-wise-green mb-1">
                  Publications
                </div>
                <h3 className="font-display font-black tracking-[-0.02em] text-2xl text-wise-green">
                  04 Published Books
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-wise-sage/85">
                  Authored four books and contributed six international book chapters for
                  pharmacy students and professionals in pharmacognosy and related subjects.
                </p>
              </div>
            </article>

            <article className="rounded-[24px] bg-wise-sage p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                <ScrollText size={26} />
              </div>
              <div>
                <div className="text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-1">
                  Consultancy
                </div>
                <h3 className="font-display font-black tracking-[-0.02em] text-2xl text-wise-ink">
                  ₹4.25 Lakh
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-wise-body">
                  Consultancy services delivered to clients across India.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ===== Student resources band (dark ink, lime type) ===== */}
      <section id="student-resources" className="bg-wise-ink text-wise-sage py-14 sm:py-16 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-ink-deep px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-green mb-4">
              <span className="w-2 h-2 rounded-full bg-wise-green" />
              Student resources
            </div>
            <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-green">
              Learn more, measure better.
            </h2>
            <p className="mt-3 text-base sm:text-lg leading-[1.6] text-wise-sage/85">
              Free pharma guides and an interactive powder cone measurement tool, made for
              students and researchers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RESOURCES.map((resource) => (
              <a
                key={resource.title}
                href={resource.href}
                onClick={(e) => handleInternalLink(e, resource.path)}
                className="group rounded-[24px] bg-wise-ink-deep border border-wise-green/25 p-6 sm:p-7 flex flex-col hover:border-wise-green/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-wise-green text-wise-ink">
                    {resource.icon}
                  </span>
                  <ArrowUpRight
                    size={20}
                    className="text-wise-green transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
                <h3 className="text-xl font-semibold tracking-[-0.01em] text-wise-green">
                  {resource.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-wise-sage/85 flex-1">
                  {resource.desc}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-wise-green">
                  {resource.cta}
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("/pharma")}
              className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
            >
              Explore pharma guides <ArrowRight size={18} />
            </button>
            <span className="inline-flex items-center gap-1.5 text-sm text-wise-sage/80">
              <Globe size={15} className="text-wise-green" />
              Free to use. No sign-up needed.
            </span>
          </div>
        </div>
      </section>

      {/* ===== Pharma Tools band (independent from the profile content) ===== */}
      <section id="pharma-tools" className="bg-wise-canvas border-t border-wise-ink/10 py-14 sm:py-16 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-wise-sage px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
                <span className="w-2 h-2 rounded-full bg-wise-positive" />
                Pharma tools
              </div>
              <h2 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[40px] leading-[1.05] text-wise-ink">
                Free pharma tools and calculators
              </h2>
              <p className="mt-3 text-base sm:text-lg text-wise-body">
                A separate set of interactive calculators and measuring tools for students,
                researchers, and professionals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/pharma#pharma-tools")}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active active:scale-[0.98] transition-all cursor-pointer min-h-[48px]"
            >
              Open all pharma tools <ArrowRight size={18} />
            </button>
          </div>

          <PharmaToolsGrid onNavigate={onNavigate} />

          <p className="mt-6 text-sm text-wise-mute">
            {PHARMA_TOOLS.length} tools in one place. For education and lab use only.
          </p>
        </div>
      </section>

      {/* ===== Closing band (sage canvas) ===== */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12">
        <div className="rounded-[24px] bg-wise-canvas p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-3">
            <Users size={20} className="shrink-0 mt-0.5 text-wise-positive-deep" />
            <p className="text-sm sm:text-base leading-relaxed text-wise-body max-w-2xl">
              This profile page highlights the academic and professional work of Dr. Nitin G.
              Sutar. For corrections or updates, use the contact page on tech.bmjapps.in.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("/contact")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-5 py-2.5 text-sm font-semibold text-wise-ink hover:bg-wise-green-pale transition-colors cursor-pointer min-h-[44px]"
          >
            Contact
            <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
