import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { Github, Linkedin, Mail, Sun, Moon, ArrowUpRight, Check, Loader2, Search } from "lucide-react";

// NOTE: This single-file component is meant for quick preview and as a starter.
// It includes: animated hero, cursor highlight, dark mode toggle, scroll progress,
// parallax, sections with whileInView animations, skills filters, projects grid
// w/ modal + search + filters, magnetic social icons, and an animated contact form.
// You can copy this into a Next.js or Vite React app and add Tailwind + Framer Motion.

const sections = ["home", "about", "skills", "projects", "contact"] as const;

type SectionId = typeof sections[number];

type Project = {
  id: number;
  title: string;
  tag: "Frontend" | "Backend" | "Fullstack" | "UI/UX";
  description: string;
  image?: string; // placeholder
  tech: string[];
  link?: string;
};

const sampleProjects: Project[] = [
  {
    id: 1,
    title: "Neon Commerce",
    tag: "Fullstack",
    description: "E‑commerce with Next.js, Stripe, and Prisma. Animated cart + micro‑interactions.",
    tech: ["Next.js", "PostgreSQL", "Stripe", "Framer Motion"],
  },
  {
    id: 2,
    title: "HoloChat UI",
    tag: "Frontend",
    description: "Chat UI kit with typing indicators, presence, and beautiful motion states.",
    tech: ["React", "Tailwind", "Zustand", "FM"],
  },
  {
    id: 3,
    title: "API Forge",
    tag: "Backend",
    description: "Fast REST/GraphQL API template with caching, tracing, and CI.",
    tech: ["Node", "Fastify", "Redis"],
  },
  {
    id: 4,
    title: "Motionfolio",
    tag: "UI/UX",
    description: "Design system with motion tokens and animated components.",
    tech: ["Figma", "Framer", "Motion"],
  },
  {
    id: 5,
    title: "Vision Notes",
    tag: "Frontend",
    description: "Notebook app with OCR, tag filters, and buttery transitions.",
    tech: ["Vite", "React", "FM"],
  },
];

const skillGroups = {
  Frontend: ["HTML", "CSS", "Tailwind", "React", "Next.js", "Framer Motion"],
  Backend: ["Node.js", "Express", "PostgreSQL", "MongoDB", "Redis"],
  Tools: ["Git", "Docker", "Jest", "Vite", "VSCode"],
};

type SkillGroupKey = keyof typeof skillGroups;

// Utility: clamp
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

// Cursor highlight that follows the mouse
function CursorGlow() {
  const [pos, setPos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const handler = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-10"
    >
      <motion.div
        className="absolute h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/20 blur-3xl dark:bg-cyan-400/10"
        animate={{ x: pos.x, y: pos.y }}
        transition={{ type: "spring", stiffness: 120, damping: 20, mass: 0.2 }}
        style={{ mixBlendMode: "screen" }}
      />
    </motion.div>
  );
}

// Scroll progress bar
function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const height = document.body.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? scrolled / height : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-fuchsia-500 via-blue-500 to-cyan-400"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

// Dark mode toggle
function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme-dark");
    const initiallyDark = stored ? JSON.parse(stored) : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(initiallyDark);
    document.documentElement.classList.toggle("dark", initiallyDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme-dark", JSON.stringify(next));
  };

  return (
    <button
      onClick={toggle}
      className="fixed right-4 top-4 z-50 inline-flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white/70 px-3 py-2 text-sm shadow-sm backdrop-blur transition hover:scale-[1.02] hover:shadow dark:border-neutral-800 dark:bg-neutral-900/70"
      aria-label="Toggle theme"
    >
      <AnimatePresence mode="wait" initial={false}>
        {dark ? (
          <motion.span key="moon" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
            <Moon size={18} />
          </motion.span>
        ) : (
          <motion.span key="sun" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
            <Sun size={18} />
          </motion.span>
        )}
      </AnimatePresence>
      <span className="hidden sm:block">{dark ? "Dark" : "Light"} Mode</span>
    </button>
  );
}

// Parallax background gradient + particle-ish dots
function ParallaxBg() {
  const y = useMotionValue(0);
  useEffect(() => {
    const handler = () => y.set(window.scrollY);
    handler();
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, [y]);
  const translate = useTransform(y, [0, 1000], [0, -150]);
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ translateY: translate }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_20%,rgba(255,0,128,0.18),transparent),radial-gradient(60%_40%_at_30%_80%,rgba(0,200,255,0.15),transparent)] dark:bg-[radial-gradient(80%_60%_at_50%_20%,rgba(0,200,255,0.1),transparent),radial-gradient(60%_40%_at_30%_80%,rgba(255,0,128,0.08),transparent)]" />
      {/* Decorative dots */}
      <svg className="absolute -left-10 top-10 h-72 w-72 opacity-30" viewBox="0 0 200 200">
        <defs>
          <pattern id="dots" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="200" height="200" fill="url(#dots)" />
      </svg>
    </motion.div>
  );
}

// Section wrapper with padding and max width
function Section({ id, title, children }: { id: SectionId; title?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8">
      {title && (
        <motion.h2
          className="mb-10 text-2xl font-semibold tracking-tight text-neutral-800 dark:text-neutral-100 sm:text-3xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          {title}
        </motion.h2>
      )}
      {children}
    </section>
  );
}

// Typing effect (simple)
function Typing({ text }: { text: string }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (idx < text.length) {
      const t = setTimeout(() => setIdx((i) => i + 1), 60);
      return () => clearTimeout(t);
    }
  }, [idx, text]);
  return (
    <span className="inline-block min-w-[10ch] border-r-2 border-fuchsia-500 pr-1 text-balance">
      {text.slice(0, idx)}
    </span>
  );
}

// Magnetic icon wrapper
function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
        setOffset({ x, y });
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="inline-flex"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
    >
      {children}
    </div>
  );
}

function Navbar() {
  return (
    <nav className="sticky top-2 z-40 mx-auto mt-2 flex w-fit items-center gap-2 rounded-2xl border border-neutral-200 bg-white/70 px-2 py-1 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/70">
      {sections.map((s) => (
        <a
          key={s}
          href={`#${s}`}
          className="rounded-xl px-3 py-2 text-sm text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          {s.charAt(0).toUpperCase() + s.slice(1)}
        </a>
      ))}
    </nav>
  );
}

function Hero() {
  return (
    <Section id="home">
      <div className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/60 p-10 shadow-lg backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-900/60">
        <ParallaxBg />
        <div className="relative z-10 grid items-center gap-10 md:grid-cols-2">
          <div className="space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-5xl"
            >
              <Typing text="Hi, I’m Rishi — Software Developer" />
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="max-w-xl text-neutral-700 dark:text-neutral-300"
            >
              I craft snappy UIs and reliable backends with delightful motion.
            </motion.p>
            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: "View My Work", href: "#projects" },
                { label: "Contact Me", href: "#contact" },
              ].map((btn, i) => (
                <motion.a
                  key={btn.label}
                  href={btn.href}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10 px-5 py-3 font-medium text-fuchsia-600 shadow-sm transition focus:outline-none dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  {btn.label}
                  <ArrowUpRight size={18} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.a>
              ))}
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="relative mx-auto flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-tr from-fuchsia-500/30 to-cyan-400/30 shadow-inner backdrop-blur md:h-72 md:w-72"
          >
            <div className="absolute inset-0 animate-pulse rounded-full border border-white/20" />
            <motion.img
              src="https://cdn.jsdelivr.net/gh/alohe/avatars/png/vibrant_1.png"
              alt="Profile"
              className="h-40 w-40 rounded-full object-cover md:h-52 md:w-52"
              whileHover={{ rotate: 2, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
            />
          </motion.div>
        </div>
      </div>
    </Section>
  );
}

function About() {
  const cards = [
    { title: "Who I Am", body: "Developer focused on performance, accessibility, and micro‑interactions." },
    { title: "What I Do", body: "Build scalable frontends and APIs with strong UX and clean code." },
    { title: "How I Work", body: "Data‑driven decisions, rapid prototyping, and continuous delivery." },
  ];

  return (
    <Section id="about" title="About Me">
      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((c, i) => (
          <motion.div
            key={c.title}
            className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/60 p-6 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: i * 0.1, duration: 0.6 }}
          >
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-fuchsia-500/10 blur-2xl dark:bg-cyan-400/10" />
            <h3 className="mb-2 text-lg font-semibold text-neutral-900 dark:text-white">{c.title}</h3>
            <p className="text-neutral-700 dark:text-neutral-300">{c.body}</p>
          </motion.div>
        ))}
      </div>

      {/* Timeline */}
      <div className="mt-10">
        <h3 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-white">Timeline</h3>
        <div className="relative grid gap-6 md:grid-cols-2">
          {[
            { year: "2022", text: "Internship — Built first production React app." },
            { year: "2023", text: "Full‑time — Led redesign with motion system." },
            { year: "2024", text: "Shipped e‑commerce platform (Next + Stripe)." },
            { year: "2025", text: "Exploring AI‑assisted interfaces." },
          ].map((item, idx) => (
            <motion.div
              key={item.year}
              initial={{ opacity: 0, x: idx % 2 ? 20 : -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="relative rounded-2xl border border-neutral-200 bg-white/60 p-5 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60"
            >
              <div className="absolute -left-3 top-6 h-3 w-3 rounded-full bg-fuchsia-500 shadow-[0_0_0_4px_rgba(236,72,153,0.25)] dark:bg-cyan-400" />
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{item.year}</p>
              <p className="mt-1 font-medium text-neutral-900 dark:text-white">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Skills() {
  const [group, setGroup] = useState<SkillGroupKey | "All">("All");

  const skills = useMemo(() => {
    if (group === "All") return Object.entries(skillGroups);
    return [[group, skillGroups[group]] as [string, string[]]];
  }, [group]);

  return (
    <Section id="skills" title="Skills">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {["All", "Frontend", "Backend", "Tools"].map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g as any)}
            className={`rounded-2xl border px-4 py-2 text-sm transition ${
              group === g
                ? "border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-600 dark:border-cyan-400 dark:bg-cyan-400/10 dark:text-cyan-300"
                : "border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {skills.map(([title, list], idx) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: idx * 0.1, duration: 0.6 }}
            className="rounded-3xl border border-neutral-200 bg-white/60 p-6 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60"
          >
            <h4 className="mb-4 font-semibold text-neutral-900 dark:text-white">{title}</h4>
            <div className="space-y-3">
              {list.map((skill, i) => (
                <div key={skill} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-700 dark:text-neutral-300">{skill}</span>
                    <span className="text-neutral-400">{clamp(60 + i * 8, 10, 100)}%</span>
                  </div>
                  <motion.div
                    className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
                    initial={{}}
                    whileInView={{}}
                    viewport={{ once: true }}
                  >
                    <motion.div
                      className="h-full bg-gradient-to-r from-fuchsia-500 to-cyan-400"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${clamp(60 + i * 8, 10, 100)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                  </motion.div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

function Projects() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | Project["tag"]>("All");
  const [active, setActive] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    return sampleProjects.filter((p) =>
      (filter === "All" || p.tag === filter) &&
      (p.title.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase()))
    );
  }, [query, filter]);

  return (
    <Section id="projects" title="Projects">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-64 rounded-2xl border border-neutral-200 bg-white/60 pl-9 pr-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-fuchsia-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:focus:ring-cyan-400"
          />
        </div>
        {["All", "Frontend", "Backend", "Fullstack", "UI/UX"].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t as any)}
            className={`rounded-2xl border px-4 py-2 text-sm transition ${
              filter === t
                ? "border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-600 dark:border-cyan-400 dark:bg-cyan-400/10 dark:text-cyan-300"
                : "border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filtered.map((p) => (
            <motion.button
              key={p.id}
              layout
              onClick={() => setActive(p)}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.3 }}
              className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white/60 p-5 text-left shadow-sm transition hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900/60"
            >
              <div className="absolute inset-0 opacity-0 transition group-hover:opacity-100" style={{
                background: "radial-gradient(circle at 30% 0%, rgba(236,72,153,0.15), transparent 40%), radial-gradient(circle at 80% 120%, rgba(34,211,238,0.12), transparent 40%)",
              }} />
              <div className="relative z-10">
                <div className="mb-3 h-36 w-full rounded-2xl bg-gradient-to-tr from-neutral-200 to-neutral-100 dark:from-neutral-800 dark:to-neutral-900" />
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-neutral-900 dark:text-white">{p.title}</h4>
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{p.tag}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-neutral-600 dark:text-neutral-300">{p.description}</p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <motion.div
              layout
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-neutral-700/20 bg-white p-6 shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
            >
              <button
                onClick={() => setActive(null)}
                className="absolute right-3 top-3 rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-600 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
              >
                Close
              </button>
              <h4 className="pr-14 text-xl font-semibold text-neutral-900 dark:text-white">{active.title}</h4>
              <p className="mt-2 text-neutral-700 dark:text-neutral-300">{active.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {active.tech.map((t) => (
                  <span key={t} className="rounded-full bg-neutral-100 px-2 py-1 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{t}</span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}

function Contact() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
      setTimeout(() => setSent(false), 2500);
    }, 1200);
  };

  return (
    <Section id="contact" title="Contact">
      <div className="grid gap-8 md:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="relative">
            <input
              required
              className="peer w-full rounded-2xl border border-neutral-200 bg-white/60 px-4 py-3 text-sm outline-none transition placeholder-transparent focus:ring-2 focus:ring-fuchsia-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:focus:ring-cyan-400"
              placeholder="Your Name"
              id="name"
            />
            <label htmlFor="name" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-white/60 px-2 text-xs text-neutral-500 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-focus:-top-2 peer-focus:text-xs dark:bg-neutral-900/60 dark:text-neutral-400">Name</label>
          </div>
          <div className="relative">
            <input
              required
              type="email"
              className="peer w-full rounded-2xl border border-neutral-200 bg-white/60 px-4 py-3 text-sm outline-none transition placeholder-transparent focus:ring-2 focus:ring-fuchsia-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:focus:ring-cyan-400"
              placeholder="Your Email"
              id="email"
            />
            <label htmlFor="email" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-white/60 px-2 text-xs text-neutral-500 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-focus:-top-2 peer-focus:text-xs dark:bg-neutral-900/60 dark:text-neutral-400">Email</label>
          </div>
          <div className="relative">
            <textarea
              required
              rows={4}
              className="peer w-full resize-none rounded-2xl border border-neutral-200 bg-white/60 px-4 py-3 text-sm outline-none transition placeholder-transparent focus:ring-2 focus:ring-fuchsia-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:focus:ring-cyan-400"
              placeholder="Message"
              id="message"
            />
            <label htmlFor="message" className="pointer-events-none absolute left-3 top-4 bg-white/60 px-2 text-xs text-neutral-500 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-xs dark:bg-neutral-900/60 dark:text-neutral-400">Message</label>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10 px-5 py-3 font-medium text-fuchsia-600 transition hover:scale-105 active:scale-100 disabled:opacity-70 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Sending...
              </>
            ) : sent ? (
              <>
                <Check size={18} /> Sent!
              </>
            ) : (
              <>Send Message</>
            )}
          </button>
        </form>

        <div className="space-y-4">
          <p className="text-neutral-700 dark:text-neutral-300">
            Prefer email or socials? I’m quick to respond.
          </p>
          <div className="flex items-center gap-4 text-neutral-700 dark:text-neutral-300">
            <Magnetic>
              <a href="#" className="rounded-2xl border border-neutral-200 bg-white/60 p-3 shadow-sm transition hover:scale-110 dark:border-neutral-800 dark:bg-neutral-900/60" aria-label="GitHub">
                <Github />
              </a>
            </Magnetic>
            <Magnetic>
              <a href="#" className="rounded-2xl border border-neutral-200 bg-white/60 p-3 shadow-sm transition hover:scale-110 dark:border-neutral-800 dark:bg-neutral-900/60" aria-label="LinkedIn">
                <Linkedin />
              </a>
            </Magnetic>
            <Magnetic>
              <a href="#" className="rounded-2xl border border-neutral-200 bg-white/60 p-3 shadow-sm transition hover:scale-110 dark:border-neutral-800 dark:bg-neutral-900/60" aria-label="Email">
                <Mail />
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </Section>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#home"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white/80 px-3 py-2 text-sm shadow backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900/80"
        >
          ↑ Top
        </motion.a>
      )}
    </AnimatePresence>
  );
}

export default function PortfolioApp() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
      <ScrollProgress />
      <ThemeToggle />
      <CursorGlow />

      <header className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <Navbar />
      </header>

      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-20 pt-10 text-sm text-neutral-500 dark:text-neutral-400 sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} Rishi Krishnan. Built with React, Tailwind, and Framer Motion.</p>
      </footer>

      <BackToTop />
    </div>
  );
}
