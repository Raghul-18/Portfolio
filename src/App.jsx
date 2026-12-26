import { Fragment, useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import Journey from "./Journey";
import { RoleCards, RolePoints, RoleShow } from "./Roles";
import { useMedia, useSwipe } from "./swipe";
import { BRIGHT, DEEP, RGB, tones } from "./palette";
import SnakeField from "./SnakeField";
import { PatchBlast, PatchPeek, PatchPerch } from "./Patch";
import DotScene from "./DotScene";
import Intro from "./Intro";
import "./cards.css";

/* ─── GOOGLE FONTS ─── */
const FontLink = () => (
  <style>{`@import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400;500;600;700&family=Open+Sans:ital,wght@0,300;0,400;0,600;0,700;1,400;1,600&display=swap');`}</style>
);

/* ─── DATA ─── */
const ROLES = ["Integration Engineer", "Full-Stack Developer", "UI/UX Designer"];

/* ─── HERO TITLE COLOR PAIRS ─── */
const COLOR_COMBOS = [
  ["#ffffff", "#a78bfa"],
  ["#f97316", "#ffffff"],
  ["#22d3ee", "#f472b6"],
  ["#ffffff", "#34d399"],
  ["#fbbf24", "#ffffff"],
  ["#e879f9", "#67e8f9"],
  ["#ffffff", "#fb7185"],
  ["#86efac", "#fde047"],
];


/* ─── ANIMATED GRADIENT MESH ─── */
function GradientMesh({ dark }) {
  return (
    <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:0 }}>
      <div style={{ position:"absolute", width:"70%", height:"70%", top:"-20%", left:"-10%", borderRadius:"50%", background:`radial-gradient(circle, rgba(${RGB[0]},.09) 0%, transparent 70%)`, animation:"floatA 12s ease-in-out infinite", filter:"blur(40px)" }} />
      <div style={{ position:"absolute", width:"60%", height:"60%", bottom:"-10%", right:"-10%", borderRadius:"50%", background:`radial-gradient(circle, rgba(${RGB[1]},.08) 0%, transparent 70%)`, animation:"floatB 10s ease-in-out infinite 2s", filter:"blur(50px)" }} />
      <div style={{ position:"absolute", width:"40%", height:"40%", top:"40%", right:"20%", borderRadius:"50%", background:`radial-gradient(circle, rgba(${RGB[2]},.06) 0%, transparent 70%)`, animation:"floatA 14s ease-in-out infinite 4s", filter:"blur(35px)" }} />
      <div style={{ position:"absolute", inset:0, backgroundImage: dark ? "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)" : "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.04) 1px, transparent 0)", backgroundSize:"32px 32px" }} />
    </div>
  );
}

function AnimWord({ text, color, delay = 0, align = "left" }) {
  const [ref, visible] = useFadeIn();
  return (
    <span ref={ref} style={{ display: "block", color, transition: "color 0.7s cubic-bezier(0.22,1,0.36,1)", textAlign: align, lineHeight: 1 }}>
      {text.split("").map((ch, i) => (
        <span key={i} style={{ display: "inline-block", opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(32px) rotate(6deg)", transition: `opacity 0.55s cubic-bezier(0.22,1,0.36,1) ${delay + i * 38}ms, transform 0.55s cubic-bezier(0.22,1,0.36,1) ${delay + i * 38}ms`, whiteSpace: ch === " " ? "pre" : "normal" }}>{ch === " " ? "\u00a0" : ch}</span>
      ))}
    </span>
  );
}

const WORK = [
{
  id: 4, date: "Now", company: "Complyance", role: "Integration Engineer",
  about: "Building the unified e-invoicing platform, and the agentic connectors that feed it.",
  tint: "#1874ff",
  shows: [
    ["globe", "One platform", "Invoices from different business systems, checked against each country's rules and sent on their way."],
    ["sync", "Two-way sync", "Agentic connectors carry records in both directions, so each business system and the platform match."],
  ],
  bullets: [
    "Core product|Backend services and the screens people use every day, from company set-up to sales and purchase documents, in five languages.",
    "Agentic connectors|Secure sign-in, guided set-up and two-way sync. Later edits in the source system are caught and flagged for review.",
    "Tax rules|Tax IDs, credit notes and reverse charge are checked against each country's rules before anything is sent.",
  ],
},
{
  id: 1, date: "Jun 2025", dur: "May 2026", company: "Oracle Financial Services Software (OFSS)", short: "Oracle OFSS",
  location: "Chennai, India", role: "Associate Consultant, Delivery Innovation Hub", type: "Full-time",
  about: "Took two enterprise products from schema design to deployment.",
  mark: "latency", tint: "#c74634",
  win: ["60% lower latency", "in the API, by giving each type of database work its own connection pool."],
  bullets: [
    "── Ricoh Capital · B2B Lending & Leasing SaaS ──",
    "Built mobile responsive frontend workflows for originator onboarding, KYC verification, credit assessment and contract management using React and Tailwind CSS.",
    "Designed PostgreSQL schema on Supabase, wrote migrations for evolving data models and structured queries for multi role lending workflows without impacting existing data.",
    "Containerized the platform using Docker enabling smooth deployments and faster feature releases.",
    "── Insurify · Insurance Self Service Portal ──",
    "Built mobile responsive portal on Oracle Visual Builder Cloud Service with IAM based RBAC for secure multi role access.",
    "Designed and integrated a context aware RAG chatbot with FAQ retrieval pipelines to deliver accurate responses to user queries.",
  ],
},
  {
    id: 2, date: "Nov 2024", dur: "May 2025", company: "Bluestock Fintech",
    location: "Remote", role: "Software Development Intern", type: "Internship",
    about: "Built the web app and APIs behind live IPO data.",
    mark: "market", tint: "#6246ca",
    win: ["Thousands of users", "reading company details, price bands and listing numbers from these APIs."],
    bullets: [
      "Live prices|Built scalable API endpoints for current market prices with optimized latency, ensuring seamless data flow.",
      "Documents|Integrated downloadable RHP and DRHP PDFs with responsive design, enhancing accessibility across devices.",
    ],
  },
  {
    id: 3, date: "Mar 2024", dur: "Jul 2024", company: "Jithwa Solutions",
    location: "Chennai, India", role: "Full Stack Intern", type: "Internship",
    about: "My first professional work, on both sides of the stack.",
    mark: "layers", tint: "#4b4b52",
    win: ["Front to back", "React interfaces and the REST APIs that feed them."],
    bullets: [
      "Interfaces|Developed responsive web applications using ReactJS, HTML, and Tailwind CSS with cross-device compatibility.",
      "APIs|Designed and implemented RESTful APIs integrating frontend components with backend services for dynamic content.",
      "Teamwork|Used Git and JIRA for version control and agile project management, conducting code reviews to maintain quality.",
    ],
  },
];

/* status: live | opensource | indev | private */
const PROJECTS = [
  {
    id: 8, tags: ["Flutter", "Dart", "Kotlin", "AES-256", "Design System"], areas: ["Mobile"],
    name: "Verso", status: ["indev"],
    hook: "A reader, a notebook and a private vault, in one Android app.",
    why: "Books, notes and private files live in separate apps, and none of them feel like paper.",
    how: "A page-turn engine built from scratch in Flutter, worked by the volume buttons. Speech becomes words on the phone, AES-256 locks the vault, and the app never goes online.",
    scene: "verso", caption: "Read it. Write it. Keep it.", color: [255, 90, 0], tone: "#c24300", paper: true, // the app's own colours
    siteLink: "/verso/",
  },
  {
    id: 7, tags: ["Python", "Machine Learning", "Continual Learning", "Algorithm"], areas: ["AI"],
    name: "DRIFT", status: ["research"],
    hook: "Helps AI learn new things without forgetting old ones.",
    why: "When a model is trained on something new, it tends to lose what it knew before.",
    how: "Each memory gets a protected radius that adapts as training goes on.",
    scene: "drift", caption: "Protected memories survive training", color: RGB[0],
    articleLink: "https://medium.com/@raghul01020405/i-built-an-algorithm-to-stop-ai-from-forgetting-heres-what-i-found-8c8ad6125741",
  },
  {
    id: 1, tags: ["Golang", "TypeScript", "Gin", "NextJs", "PostgreSQL", "Redis"], areas: ["Backend"],
    name: "Gostat", status: ["indev"],
    hook: "Turns raw HTTP traffic into statistics you can read.",
    why: "Requests need to be checked and counted without slowing anything down.",
    how: "Small Go services authenticate each request, then store the numbers in PostgreSQL and Redis.",
    scene: "gostat", caption: "Noisy traffic in, clear statistics out", color: RGB[1],
  },
  /* Kana Master — temporarily hidden
  {
    id: 2, tags: ["TypeScript", "ReactNative", "Redux Toolkit", "i18n", "iOS"],
    name: "Kana Master", status: ["indev"],
    desc: [
      "Kana Master is an iOS application designed for learning Katakana and Hiragana. It includes various tests and practical exercises that help in learning and memorizing Japanese characters.",
      "The app also offers audio training for correct pronunciation and demonstrates how to properly draw each character.",
    ],
    visual: "kana", rev: true,
  },
  */
  /* Anime Sentry — temporarily hidden
  {
    id: 3, tags: ["Golang", "GORM", "PostgreSQL", "i18n", "goquery", "gcron"],
    name: "Anime Sentry", status: ["indev"],
    desc: [
      "Hey, anime fans! Struggling to track new episodes? Anime Sentry is your solution. Get auto-notifications for new episode releases!",
      "Send the bot your anime link, get release schedules instantly. Every 30 mins, the bot checks for new episodes using a cron schedule.",
    ],
    visual: "anime",
  },
  */
  {
    id: 4, tags: ["WebSockets", "TypeScript", "NextJs", "React", "Express"], areas: ["Backend", "Full-Stack"],
    name: "Distributed Real-Time Chat", status: ["opensource"],
    hook: "Group chat where everyone sees a message the moment it is sent.",
    why: "Many rooms are active at once, and each message must reach only the right people.",
    how: "An Express and Socket.IO server handles the rooms, with Next.js and TypeScript in front.",
    scene: "chat", caption: "Every room talking at once", color: RGB[2],
    githubLink: "https://github.com/Raghul-18/Let-s-Txt.git",
  },
  {
    id: 5, tags: ["Python", "RAG", "LangChain", "Vector DB", "FastAPI"], areas: ["AI", "Full-Stack"],
    name: "Universal AI Chatbot", status: ["opensource"],
    hook: "Turn any AI model into your own, without training one.",
    why: "A base model knows nothing about you or your work, and building a new one is out of reach.",
    how: "Pick a base model, then wrap it with your instructions, knowledge base and tools. Self-hosted, built on Open WebUI.",
    scene: "wrap", caption: "Same base model, wrapped into your own", color: RGB[3],
    githubLink: "https://github.com/Raghul-18/universal_chatbot.git",
  },
  {
    id: 6, tags: ["React", "Supabase", "PostgreSQL", "React Query", "Zustand"], areas: ["Full-Stack"],
    name: "Lender", status: ["private", "indev"],
    hook: "Leasing in one place, from onboarding to the last payment.",
    why: "Originators, admins and customers all need different views of the same deal.",
    how: "One platform for documents, credit review, contracts and quotes, with payments tracked by Supabase Edge Functions.",
    scene: "lender", caption: "Out in one go, back in instalments", color: RGB[4],
  },
];

const AREAS = ["AI", "Mobile", "Backend", "Full-Stack"];

const STATUS_CONFIG = {
  live:       { label: "Live" },
  research:   { label: "Research" },
  opensource: { label: "Open Source" },
  indev:      { label: "In Development" },
  private:    { label: "Private" },
};

/* What I do, each with somewhere to see it */
const DOES = [
  { title: "Connect systems", text: "Connectors that sign in securely, keep both sides in sync and check the data before it leaves.", link: "See my current role", role: 4 },
  { title: "Build products",  text: "Full-stack apps, from the database schema and APIs to the interface and the Docker deployment.", link: "See the Oracle work", role: 1 },
  { title: "Explore AI",      text: "Research into how models forget, and tools that answer from your own documents.", link: "See the AI projects", area: "AI" },
];

const STACK = [
  { title: "Backend", items: ["Python", "Golang", "Node.js", "Gin", "REST APIs", "Microservices", "WebSockets"] },
  { title: "Frontend", items: ["React", "NextJs", "ReactNative", "Flutter", "TypeScript", "Tailwind CSS"] },
  { title: "Cloud & DB", items: ["OCI", "Oracle VBCS", "PostgreSQL", "Redis", "MongoDB"] },
  { title: "Design", items: ["Figma", "Adobe XD", "Prototyping", "Wireframing", "UI/UX"] },
  { title: "DevOps", items: ["Docker", "Git", "JIRA", "Kafka", "CI/CD", "Linux"] },
  { title: "Learning", items: ["Rust", "Kubernetes", "LLM Fine-tuning"], learning: true },
];

const ARTICLES_PAGES = [
  [
    { title: "I Built an Algorithm to Stop AI from Forgetting. Here's What I Found.", desc: "A technical deep dive into DRIFT — Dynamic Radius Intelligence with Forgetting Tolerance — continual learning, adaptive memory, and why existing AI memory tools all miss the same thing.", emoji: "🧠", link: "https://medium.com/@raghul01020405/i-built-an-algorithm-to-stop-ai-from-forgetting-heres-what-i-found-8c8ad6125741" },
    { title: "Dockerizing a Full-Stack App: Beyond the Basics", desc: "Go beyond hello-world Docker setups — multi-stage builds, secrets management, and orchestration patterns for real-world full-stack applications.", emoji: "🐳" },
    { title: "React Patterns You Should Know in 2025", desc: "A deep dive into compound components, render props, custom hooks, and the emerging patterns reshaping how we think about React architecture today.", emoji: "⚛️" },
    { title: "Designing Fault-Tolerant REST APIs with Gin and PostgreSQL", desc: "From connection pooling and graceful shutdowns to retry logic and circuit breakers — how to build APIs that stay up when everything else falls apart.", emoji: "🛡️" },
  ],
  [
    { title: "Redis Caching Strategies for High-Traffic Applications", desc: "Exploring cache-aside, write-through, and write-behind strategies with practical Golang examples to drastically cut latency in production systems.", emoji: "⚡" },
    { title: "Type-Safe State Management with Redux Toolkit in React Native", desc: "How to structure Redux slices, async thunks, and selectors in a large-scale React Native app without losing your mind or type safety.", emoji: "📱" },
    { title: "Internationalization Done Right: i18n in Modern Web Apps", desc: "A practical walkthrough of pluralization rules, locale-aware formatting, and lazy-loading translation bundles in React and React Native projects.", emoji: "🌏" },
    { title: "OCI + Oracle Autonomous Database: A Developer's Survival Guide", desc: "Everything I wish I knew before deploying cloud-native apps on Oracle Cloud Infrastructure — from VBCS quirks to Autonomous DB connection tricks.", emoji: "☁️" },
  ],
  [
    { title: "Generative AI in Enterprise Workflows: Real Integration Patterns", desc: "Moving past demos — how to integrate LLM-powered automation into legacy enterprise systems without breaking everything around it.", emoji: "🤖" },
    { title: "Scraping at Scale with goquery and gcron: A Bot's Life", desc: "Building a resilient, schedule-aware web scraper in Golang that handles rate limits, failures, and incremental updates like a well-behaved citizen.", emoji: "🕷️" },
    { title: "IPO Data APIs: Building Financial Backends That Scale", desc: "Behind the scenes of building REST APIs for real-time IPO listing data — architecture decisions, latency optimizations, and lessons from production.", emoji: "📈" },
    { title: "Agile in Practice: Git, JIRA, and Code Reviews That Actually Work", desc: "A developer's perspective on making version control workflows, sprint rituals, and code review culture genuinely improve team output and code quality.", emoji: "🔄" },
  ],
];

const HERO_ARTICLES = [
  { title: "I Built an Algorithm to Stop AI from Forgetting", desc: "DRIFT: adaptive memory protection for continual learning — why AI assistants forget, and how to stop it mathematically.", emoji: "🧠", link: "https://medium.com/@raghul01020405/i-built-an-algorithm-to-stop-ai-from-forgetting-heres-what-i-found-8c8ad6125741" },
];

const RESUME_LINK = "https://drive.google.com/file/d/1hLi_rCwOGm2qphauenxb3HcBg0HlfAsZ/view?usp=sharing";

/* ─── EMAILJS CONFIG (Vite) ──────────────────────────────────────────
   Add these to your .env file in the project root:
     VITE_EMAILJS_SERVICE_ID=your_service_id
     VITE_EMAILJS_TEMPLATE_ID=your_template_id
     VITE_EMAILJS_PUBLIC_KEY=your_public_key
   ------------------------------------------------------------------ */
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID ?? "";
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? "";
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? "";

/* ─── DINO SOUND ENGINE (Web Audio API — no external files needed) ─── */
function createDinoSounds() {
  let ctx = null;
  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, type, vol, attack, sustain, release, startT) {
    const ac = getCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain); gain.connect(ac.destination);
    osc.type = type; osc.frequency.setValueAtTime(freq, startT);
    gain.gain.setValueAtTime(0, startT);
    gain.gain.linearRampToValueAtTime(vol, startT + attack);
    gain.gain.setValueAtTime(vol, startT + attack + sustain);
    gain.gain.linearRampToValueAtTime(0, startT + attack + sustain + release);
    osc.start(startT); osc.stop(startT + attack + sustain + release + 0.01);
  }
  function noise(vol, dur, startT) {
    const ac = getCtx();
    const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass"; filter.frequency.value = 200;
    src.buffer = buf;
    src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
    gain.gain.setValueAtTime(vol, startT);
    gain.gain.linearRampToValueAtTime(0, startT + dur);
    src.start(startT); src.stop(startT + dur);
  }
  return {
    jump() {
      try {
        const ac = getCtx(); const t = ac.currentTime;
        tone(200, "sine", 0.18, 0.01, 0.01, 0.12, t);
        tone(320, "sine", 0.12, 0.02, 0.02, 0.1,  t + 0.03);
        tone(480, "sine", 0.08, 0.02, 0.01, 0.08, t + 0.07);
      } catch(e) {}
    },
    land() {
      try {
        const ac = getCtx(); const t = ac.currentTime;
        noise(0.12, 0.06, t);
        tone(120, "square", 0.06, 0.005, 0.01, 0.05, t);
      } catch(e) {}
    },
    die() {
      try {
        const ac = getCtx(); const t = ac.currentTime;
        tone(400, "sawtooth", 0.2,  0.01, 0.02, 0.08, t);
        tone(300, "sawtooth", 0.18, 0.01, 0.02, 0.1,  t + 0.06);
        tone(200, "sawtooth", 0.15, 0.01, 0.04, 0.15, t + 0.12);
        tone(100, "sawtooth", 0.12, 0.01, 0.06, 0.2,  t + 0.18);
        noise(0.15, 0.3, t);
      } catch(e) {}
    },
    score(milestone) {
      try {
        const ac = getCtx(); const t = ac.currentTime;
        const freqs = milestone >= 5 ? [523, 659, 784, 1047] : [440, 554, 659];
        freqs.forEach((f, i) => tone(f, "sine", 0.1, 0.01, 0.04, 0.08, t + i * 0.07));
      } catch(e) {}
    },
    step(frame) {
      try {
        if (frame % 6 !== 0) return;
        const ac = getCtx(); const t = ac.currentTime;
        noise(0.04, 0.03, t);
      } catch(e) {}
    },
  };
}

/* ─── ICONS ─── */
const GithubIcon   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>;
const LinkedInIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>;
const EmailIcon    = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>;
const InstagramIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>;
const MenuIcon     = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const CloseIcon    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const SunIcon      = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;
const MoonIcon     = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;
const DownloadIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;

/* ─── HOOKS & HELPERS ─── */
function useFadeIn() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}
function FadeIn({ children, delay = 0, style = {}, from = "bottom" }) {
  const [ref, visible] = useFadeIn();
  const transforms = { bottom: "translateY(28px)", top: "translateY(-16px)", left: "translateX(-24px)", right: "translateX(24px)" };
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "none" : (transforms[from] || "translateY(28px)"),
      transition: `opacity 0.65s cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 0.65s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      ...style
    }}>
      {children}
    </div>
  );
}

/* ─── STATUS BADGE ─── */
function StatusBadge({ type }) {
  const c = STATUS_CONFIG[type];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "var(--accent)", borderRadius: 50, padding: "4px 11px", fontSize: 11, fontWeight: 600, color: "#101012", fontFamily: "'Fira Code',monospace", whiteSpace: "nowrap" }}>
      {c.label}
    </span>
  );
}

/* ─── SKILL BAR ─── */
/* Words light up in reading order as the paragraph scrolls into view */
/* ─── SECTION HEADER ─── */
function SectionHeader({ title, children }) {
  return <div className="section-head"><h2>{title}</h2>{children}</div>;
}

/* ─── HERO FEATURED ARTICLE (replaces carousel when only 1 item) ─── */
function HeroCarousel({ dark }) {
  const a = HERO_ARTICLES[0];
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ opacity: 0, animation: "fadeSlideUp 0.7s cubic-bezier(0.22,1,0.36,1) 0.75s forwards" }}>
      {/* Label */}
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
        <span style={{ fontFamily:"'Fira Code',monospace", fontSize:10, color:"var(--mid)", letterSpacing:"0.08em" }}>... /latest-writing ...</span>
        <span style={{ height:1, flex:1, background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)" }} />
      </div>

      {/* Featured card — horizontal split */}
      <a
        href={a.link || "#"}
        target={a.link ? "_blank" : undefined}
        rel="noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="card lift article-card"
      >
        <div className="article-scene"><DotScene scene="forget" color={RGB[0]} dark={dark} pitch={5.5} /></div>

        {/* Right — text content */}
        <div style={{ padding:"14px 20px", display:"flex", flexDirection:"column", justifyContent:"center", gap:6 }}>
          {/* Badge */}
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ fontFamily:"'Fira Code',monospace", fontSize:9, color:"var(--main)", background:"var(--bg)", borderRadius:50, padding:"2px 8px", letterSpacing:"0.06em" }}>FEATURED ARTICLE</span>
          </div>
          <h4 style={{ fontFamily:"'Fira Code',monospace", fontSize:13, fontWeight:600, color:"var(--white)", lineHeight:1.45, margin:0 }}>{a.title}</h4>
          <p className="article-desc" style={{ fontSize:11, color:"var(--mid)", lineHeight:1.6, margin:0 }}>{a.desc}</p>
          <div style={{ display:"inline-flex", alignItems:"center", gap:6, marginTop:2 }}>
            <span style={{ fontSize:11, fontWeight:600, color: hovered ? "var(--main)" : "var(--light)", transition:"color 0.25s", fontFamily:"'Open Sans',sans-serif" }}>Read on Medium</span>
            <span style={{ fontSize:13, color: hovered ? "var(--main)" : "var(--mid)", transition:"color 0.25s, transform 0.25s", display:"inline-block", transform: hovered ? "translateX(3px)" : "none" }}>→</span>
          </div>
        </div>
      </a>
    </div>
  );
}

/* ─── DINO MINI PREVIEW (looping animation, no interaction) ─── */
function DinoMiniPreview({ dark }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");
    const W = canvas.width  = Math.max(300, canvas.clientWidth);
    const H = canvas.height = 110;
    const GND  = H - 40;
    const GRAV = 0.55;

    const dino = { x: 60, y: GND, w: 28, h: 34, vy: 0, onGround: true, frame: 0, ft: 0 };
    const obstacles = [
      { x: W + 40,  h: 26, w: 14 },
      { x: W + 260, h: 32, w: 16 },
    ];
    let speed = 4;
    let jumpTimer = 0;
    let jumpInterval = 95;
    let groundX = 0;
    let clouds = [{ x: 120, y: 18, w: 60 }, { x: 340, y: 10, w: 48 }];

    function autoJump() {
      // find nearest obstacle
      const ahead = obstacles.filter(o => o.x > dino.x).sort((a,b) => a.x - b.x)[0];
      if (ahead && ahead.x - dino.x < 66 && dino.onGround) {
        dino.vy = -8; dino.onGround = false;
      }
    }

    function drawDino(d) {
      const c = dark ? "#ffffff" : "#121212";
      ctx.fillStyle = c;
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.fillRect(d.x + d.w - 7, d.y - 11, 13, 13);
      ctx.fillStyle = dark ? "#121212" : "#ffffff";
      ctx.fillRect(d.x + d.w + 1, d.y - 8, 4, 4);
      ctx.fillStyle = c;
      ctx.fillRect(d.x - 7, d.y + 7, 9, 6);
      if (d.onGround) {
        const alt = Math.floor(d.frame / 3) % 2 === 0;
        ctx.fillRect(d.x + 4,  d.y + d.h, 7, alt ? 10 : 6);
        ctx.fillRect(d.x + 16, d.y + d.h, 7, alt ? 6  : 10);
      } else {
        ctx.fillRect(d.x + 4,  d.y + d.h, 7, 8);
        ctx.fillRect(d.x + 16, d.y + d.h, 7, 8);
      }
    }

    function drawCactus(o) {
      ctx.fillStyle = dark ? "#2cb67d" : "#1a7a50";
      const cy = GND + dino.h - o.h;
      ctx.fillRect(o.x, cy, o.w, o.h);
      ctx.fillRect(o.x - 6, cy + 8,  6, Math.floor(o.h * 0.38));
      ctx.fillRect(o.x + o.w, cy + 10, 6, Math.floor(o.h * 0.32));
      ctx.fillRect(o.x - 6, cy + 8  - 9, 5, 11);
      ctx.fillRect(o.x + o.w, cy + 10 - 8, 5, 10);
    }

    function drawCloud(cl) {
      ctx.fillStyle = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
      ctx.beginPath();
      ctx.ellipse(cl.x, cl.y, cl.w * 0.45, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x - cl.w*0.18, cl.y + 4, cl.w * 0.3, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x + cl.w*0.18, cl.y + 5, cl.w * 0.27, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function loop() {
      rafRef.current = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, W, H);


      // clouds
      clouds.forEach(cl => { cl.x -= speed * 0.25; if (cl.x + cl.w < 0) cl.x = W + 20; drawCloud(cl); });

      // ground
      ctx.fillStyle = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(0, GND + dino.h + 1, W, 1.5);

      // physics
      dino.vy += GRAV;
      dino.y  += dino.vy;
      if (dino.y >= GND) { dino.y = GND; dino.vy = 0; dino.onGround = true; }
      else dino.onGround = false;

      dino.ft++;
      if (dino.ft > 2) { dino.frame++; dino.ft = 0; }

      autoJump();

      // obstacles loop
      obstacles.forEach(o => {
        o.x -= speed;
        if (o.x + o.w < -10) o.x = W + 60 + Math.random() * 120;
        drawCactus(o);
      });

      drawDino(dino);
    }

    loop();
    return () => cancelAnimationFrame(rafRef.current);
  }, [dark]);

  return <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: 110 }} />;
}

/* ─── DINO GAME MODAL ─── */
const TOUCH = window.matchMedia("(hover: none), (pointer: coarse)").matches;

function DinoModal({ onClose, dark }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef(null);
  const rafRef    = useRef(null);
  const soundRef  = useRef(null);
  const wrapRef   = useRef(null);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);

  useEffect(() => {
    const onEsc = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  const toggleMute = () => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
  };

  useEffect(() => {
    soundRef.current = createDinoSounds();
    const snd = () => {
      if (!mutedRef.current) soundRef.current;
    };
    void snd;

    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");
    const W = canvas.width  = Math.min(700, Math.max(320, Math.floor(innerWidth * 0.95) - 2));
    const H = canvas.height = 220;

    const GND   = H - 70;
    const GRAV  = 0.6;
    const JUMP  = -13;
    const SPD0  = 5;

    const state = {
      dino:     { x: 80, y: GND, w: 40, h: 48, vy: 0, onGround: true, dead: false, frame: 0, frameTimer: 0, wasOnGround: true },
      obstacles: [],
      score:    0,
      hi:       (() => { try { return parseInt(localStorage.getItem('dino_hi') || '0'); } catch(e) { return 0; } })(),
      speed:    SPD0,
      spawnT:   0,
      started:  false,
      over:     false,
      shake:    0,
      particles: [],
      lastMilestone: 0,
      milestoneFlash: 0,
      clouds:   [
        { x: 200, y: 40, w: 80 },
        { x: 500, y: 25, w: 60 },
        { x: 650, y: 55, w: 70 },
      ],
      groundX: 0,
    };
    stateRef.current = state;

    function play(name, ...args) {
      if (!mutedRef.current && soundRef.current) {
        try { soundRef.current[name](...args); } catch(e) {}
      }
    }

    function jump() {
      if (!state.started) { state.started = true; return; }
      if (state.over) { restart(); return; }
      if (state.dino.onGround) {
        state.dino.vy = JUMP;
        state.dino.onGround = false;
        play("jump");
        // spawn jump particles
        for (let i = 0; i < 6; i++) {
          state.particles.push({
            x: state.dino.x + state.dino.w / 2,
            y: GND + state.dino.h,
            vx: (Math.random() - 0.5) * 3,
            vy: -(Math.random() * 2 + 1),
            life: 1, size: Math.random() * 4 + 2, type: "dust"
          });
        }
      }
    }

    function restart() {
      state.dino     = { x: 80, y: GND, w: 40, h: 48, vy: 0, onGround: true, dead: false, frame: 0, frameTimer: 0, wasOnGround: true };
      state.obstacles = [];
      state.score    = 0;
      state.speed    = SPD0;
      state.spawnT   = 0;
      state.started  = true;
      state.over     = false;
      state.shake    = 0;
      state.particles = [];
      state.lastMilestone = 0;
      state.milestoneFlash = 0;
    }

    const onKey = e => { if (["Space","ArrowUp"].includes(e.code)) { e.preventDefault(); jump(); } };
    const onTap = ()  => jump();
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onTap);

    function spawnObstacle() {
      const h   = 30 + Math.random() * 30;
      const w   = 18 + Math.random() * 14;
      const cnt = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < cnt; i++) {
        state.obstacles.push({ x: W + i * (w + 6), y: GND + state.dino.h - h, w, h });
      }
    }

    function drawDino(d) {
      const c = dark ? "#ffffff" : "#121212";
      ctx.fillStyle = d.dead ? "#e06c75" : c;
      // body
      ctx.fillRect(d.x, d.y, d.w, d.h);
      // head bump
      ctx.fillRect(d.x + d.w - 10, d.y - 16, 18, 18);
      // eye (blink on death)
      ctx.fillStyle = dark ? "#121212" : "#ffffff";
      if (d.dead) {
        // X eyes
        ctx.fillStyle = "#e06c75";
        ctx.fillRect(d.x + d.w + 1, d.y - 13, 3, 3);
        ctx.fillRect(d.x + d.w + 4, d.y - 10, 3, 3);
        ctx.fillRect(d.x + d.w + 1, d.y - 10, 3, 3);
        ctx.fillRect(d.x + d.w + 4, d.y - 13, 3, 3);
      } else {
        ctx.fillRect(d.x + d.w + 2, d.y - 12, 5, 5);
      }
      // legs (animated)
      ctx.fillStyle = d.dead ? "#e06c75" : c;
      if (d.onGround) {
        const legOff = Math.floor(d.frame / 3) % 2 === 0;
        ctx.fillRect(d.x + 6,  d.y + d.h,      10, legOff ? 14 : 8);
        ctx.fillRect(d.x + 22, d.y + d.h, 10, legOff ? 8  : 14);
      } else {
        ctx.fillRect(d.x + 6,  d.y + d.h, 10, 10);
        ctx.fillRect(d.x + 22, d.y + d.h, 10, 10);
      }
      // tail
      ctx.fillRect(d.x - 10, d.y + 10, 12, 8);
    }

    function drawCactus(o) {
      ctx.fillStyle = dark ? "#2cb67d" : "#1a7a50";
      ctx.fillRect(o.x, o.y, o.w, o.h);
      const armH = Math.floor(o.h * 0.4);
      ctx.fillRect(o.x - 8,  o.y + 10, 8,  armH);
      ctx.fillRect(o.x + o.w, o.y + 14, 8,  armH - 4);
      ctx.fillRect(o.x - 8,  o.y + 10 - 12, 6, 14);
      ctx.fillRect(o.x + o.w, o.y + 14 - 10, 6, 12);
    }

    function drawCloud(cl) {
      ctx.fillStyle = dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)";
      ctx.beginPath();
      ctx.ellipse(cl.x,           cl.y,      cl.w * 0.5, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x - cl.w*0.2, cl.y + 5, cl.w * 0.35, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x + cl.w*0.2, cl.y + 6, cl.w * 0.3,  9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function collides(a, b) {
      const pad = 6;
      return (
        a.x + pad < b.x + b.w - pad &&
        a.x + a.w - pad > b.x + pad &&
        a.y + pad < b.y + b.h &&
        a.y + a.h > b.y + pad
      );
    }

    function loop() {
      rafRef.current = requestAnimationFrame(loop);

      const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 6 : 0;
      const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 3 : 0;
      if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.08);

      ctx.save();
      ctx.translate(shakeX, shakeY);

      ctx.clearRect(0, 0, W, H);

      const bg = dark ? "#121212" : "#f0f0f0";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // milestone flash overlay
      if (state.milestoneFlash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${state.milestoneFlash * 0.12})`;
        ctx.fillRect(0, 0, W, H);
        state.milestoneFlash = Math.max(0, state.milestoneFlash - 0.06);
      }

      // clouds
      state.clouds.forEach(cl => {
        if (state.started && !state.over) cl.x -= state.speed * 0.3;
        if (cl.x + cl.w < 0) cl.x = W + 20;
        drawCloud(cl);
      });

      // ground
      ctx.fillStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
      ctx.fillRect(0, GND + state.dino.h + 2, W, 2);

      if (!state.started) {
        drawDino(state.dino);
        ctx.fillStyle = dark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
        ctx.font = "bold 16px 'Fira Code',monospace";
        ctx.textAlign = "center";
        ctx.fillText(TOUCH ? "Tap to start" : "Press SPACE or tap to start", W / 2, H / 2 - 10);
        ctx.font = "12px 'Fira Code',monospace";
        ctx.fillText("Avoid the cacti!", W / 2, H / 2 + 14);
        ctx.textAlign = "left";
        ctx.restore();
        return;
      }

      if (!state.over) {
        const d = state.dino;
        const prevOnGround = d.onGround;

        // gravity
        d.vy += GRAV;
        d.y  += d.vy;
        if (d.y >= GND) {
          d.y = GND; d.vy = 0;
          if (!prevOnGround) {
            // just landed
            play("land");
            for (let i = 0; i < 4; i++) {
              state.particles.push({
                x: d.x + d.w / 2 + (Math.random() - 0.5) * 20,
                y: GND + d.h,
                vx: (Math.random() - 0.5) * 2.5,
                vy: -(Math.random() * 1.5 + 0.5),
                life: 1, size: Math.random() * 3 + 1, type: "dust"
              });
            }
          }
          d.onGround = true;
        } else d.onGround = false;

        // footstep sounds
        if (d.onGround) play("step", d.frame);

        // animate legs
        d.frameTimer++;
        if (d.frameTimer > 2) { d.frame++; d.frameTimer = 0; }

        // speed ramp
        state.score  += 1;
        state.speed   = SPD0 + Math.floor(state.score / 300) * 0.8;

        // score milestone every 500pts
        const milestone = Math.floor(state.score / 500);
        if (milestone > state.lastMilestone) {
          state.lastMilestone = milestone;
          state.milestoneFlash = 1;
          play("score", milestone);
        }

        // spawn
        state.spawnT++;
        const minGap = Math.max(55, 90 - Math.floor(state.score / 200) * 5);
        if (state.spawnT > minGap + Math.random() * 40) {
          spawnObstacle();
          state.spawnT = 0;
        }

        // move & draw obstacles
        state.obstacles = state.obstacles.filter(o => o.x + o.w > -10);
        state.obstacles.forEach(o => {
          o.x -= state.speed;
          drawCactus(o);
          if (collides(d, o)) {
            state.over = true;
            d.dead     = true;
            state.shake = 1;
            play("die");
            if (state.score > state.hi) {
              state.hi = state.score;
              try { localStorage.setItem('dino_hi', String(state.hi)); } catch(e) {}
            }
            // death explosion particles
            for (let i = 0; i < 14; i++) {
              const angle = (i / 14) * Math.PI * 2;
              state.particles.push({
                x: d.x + d.w / 2, y: d.y + d.h / 2,
                vx: Math.cos(angle) * (Math.random() * 4 + 1),
                vy: Math.sin(angle) * (Math.random() * 4 + 1) - 2,
                life: 1, size: Math.random() * 5 + 2, type: "spark"
              });
            }
          }
        });
      }

      // draw particles
      state.particles = state.particles.filter(p => p.life > 0);
      state.particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 0.05;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.type === "spark"
          ? (dark ? `rgba(255,${Math.floor(p.life * 200)},80,1)` : "#e06c75")
          : (dark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.25)");
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.globalAlpha = 1;
      });

      drawDino(state.dino);

      // score
      const sc = String(Math.floor(state.score / 5)).padStart(5, "0");
      const hi = String(Math.floor(state.hi   / 5)).padStart(5, "0");
      ctx.fillStyle = dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)";
      ctx.font      = "bold 14px 'Fira Code',monospace";
      ctx.textAlign = "right";
      ctx.fillText(`HI ${hi}  ${sc}`, W - 16, 24);
      ctx.textAlign = "left";

      if (state.over) {
        ctx.fillStyle = dark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.6)";
        ctx.fillRect(W/2 - 160, H/2 - 38, 320, 64);
        ctx.fillStyle = dark ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.8)";
        ctx.font      = "bold 20px 'Fira Code',monospace";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", W / 2, H / 2 - 10);
        ctx.font = "13px 'Fira Code',monospace";
        ctx.fillStyle = dark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
        ctx.fillText(TOUCH ? "Tap to restart" : "Press SPACE or tap to restart", W / 2, H / 2 + 16);
        ctx.textAlign = "left";
      }

      ctx.restore();
    }

    loop();
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onTap);
    };
  }, [dark]);

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.88)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeSlide 0.3s ease" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={wrapRef} style={{ background: dark ? "#121212" : "#f0f0f0", borderRadius: 20, overflow: "hidden", border: dark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)", maxWidth: "95vw", animation: "fadeSlideUp 0.35s cubic-bezier(0.22,1,0.36,1)" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)" }}>
          <span style={{ fontFamily: "'Fira Code',monospace", fontSize: 13, color: dark ? "#f5f5f5" : "#121212", fontWeight: 600 }}>🦕 Dino Run</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 11, color: dark ? "#a6a6a6" : "#666", fontFamily: "'Fira Code',monospace" }}>{TOUCH ? "Tap to jump" : "SPACE / tap to jump"}</span>
            {/* Mute toggle */}
            <button
              onClick={toggleMute}
              title={muted ? "Unmute" : "Mute"}
              style={{ background: "transparent", border: dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.12)", borderRadius: "50%", width: 28, height: 28, color: dark ? "#a6a6a6" : "#666", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, transition: "border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"}
            >{muted ? "🔇" : "🔊"}</button>
            <button onClick={onClose} style={{ background: "transparent", border: dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.12)", borderRadius: "50%", width: 28, height: 28, color: dark ? "#a6a6a6" : "#666", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, transition: "border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"}>✕</button>
          </div>
        </div>
        {/* Canvas */}
        <canvas ref={canvasRef} style={{ display: "block", maxWidth: "100%", touchAction: "manipulation" }} />
      </div>
    </div>
  );
}

/* ─── FOOTER QUOTE ─── */
const FOOTER_QUOTES = [
  { line: "Let's build something", accent: "extraordinary." },
  { line: "Great code meets",      accent: "great design." },
  { line: "Available for your",    accent: "next big idea." },
  { line: "Let's work",            accent: "together." },
];

function FooterQuote() {
  const [idx, setIdx]         = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setIdx(i => (i + 1) % FOOTER_QUOTES.length); setVisible(true); }, 400);
    }, 3200);
    return () => clearInterval(t);
  }, []);

  const q = FOOTER_QUOTES[idx];
  return (
    <div className="foot-quote">
      <p><span className={`quote${visible ? "" : " out"}`}>{q.line} <em>{q.accent}</em></span></p>
      <span className="foot-open"><i className="live" />Open to opportunities, Chennai, India</span>
    </div>
  );
}

/* ─── CONTACT FORM ─── */
function FloatInput({ name, placeholder, value, onChange, type = "text", dark, error }) {
  const [focused, setFocused] = useState(false);
  const filled = value.length > 0;
  const active = focused || filled;
  const bg = "var(--field)";
  const borderC = error
    ? "#e06c75"
    : focused
    ? dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)"
    : "transparent";
  return (
    <div style={{ position: "relative", width: "100%" }}>
      <label style={{ position: "absolute", left: 14, top: active ? 6 : "50%", transform: active ? "none" : "translateY(-50%)", fontSize: active ? 10 : 13, color: error ? "#e06c75" : focused ? (dark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)") : "var(--mid)", transition: "all 0.2s cubic-bezier(0.22,1,0.36,1)", pointerEvents: "none", fontFamily: "'Open Sans',sans-serif", zIndex: 1 }}>
        {placeholder}
      </label>
      <input name={name} type={type} value={value} onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ width: "100%", background: bg, border: `1px solid ${borderC}`, borderRadius: 10, padding: active ? "22px 14px 8px" : "14px 14px", color: dark ? "#f5f5f5" : "#121212", fontSize: 13, fontFamily: "'Open Sans',sans-serif", outline: "none", transition: "border-color 0.2s, padding 0.2s", boxSizing: "border-box" }} />
    </div>
  );
}

function FloatTextarea({ name, placeholder, value, onChange, dark, error }) {
  const [focused, setFocused] = useState(false);
  const filled = value.length > 0;
  const active = focused || filled;
  const bg = "var(--field)";
  const borderC = error
    ? "#e06c75"
    : focused
    ? dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)"
    : "transparent";
  return (
    <div style={{ position: "relative", width: "100%" }}>
      <label style={{ position: "absolute", left: 14, top: active ? 8 : 14, fontSize: active ? 10 : 13, color: error ? "#e06c75" : focused ? (dark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)") : "var(--mid)", transition: "all 0.2s cubic-bezier(0.22,1,0.36,1)", pointerEvents: "none", fontFamily: "'Open Sans',sans-serif", zIndex: 1 }}>
        {placeholder}
      </label>
      <textarea name={name} value={value} onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ width: "100%", background: bg, border: `1px solid ${borderC}`, borderRadius: 10, padding: active ? "26px 14px 10px" : "14px", color: dark ? "#f5f5f5" : "#121212", fontSize: 13, fontFamily: "'Open Sans',sans-serif", outline: "none", resize: "vertical", minHeight: 120, transition: "border-color 0.2s", boxSizing: "border-box" }} />
    </div>
  );
}

function ContactForm({ dark }) {
  const [form, setForm]     = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({ name: false, email: false, subject: false, message: false });
  const [touched, setTouched] = useState({ name: false, email: false, subject: false, message: false });
  const [status, setStatus] = useState("idle");
  const [flying, setFlying] = useState(false);

  const validate = (field, value) => {
    if (field === "email") return value.trim() === "" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    return value.trim() === "";
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (touched[name]) setErrors(er => ({ ...er, [name]: validate(name, value) }));
  };

  const handleBlur = e => {
    const { name, value } = e.target;
    setTouched(t => ({ ...t, [name]: true }));
    setErrors(er => ({ ...er, [name]: validate(name, value) }));
  };

  const handleSubmit = async () => {
    const newTouched = { name: true, email: true, subject: true, message: true };
    const newErrors = {
      name:    validate("name",    form.name),
      email:   validate("email",   form.email),
      subject: validate("subject", form.subject),
      message: validate("message", form.message),
    };
    setTouched(newTouched);
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    setFlying(true);
    setStatus("sending");
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service_id: EMAILJS_SERVICE_ID, template_id: EMAILJS_TEMPLATE_ID, user_id: EMAILJS_PUBLIC_KEY,
          template_params: { from_name: form.name, from_email: form.email, subject: form.subject, message: form.message } }),
      });
      if (res.ok) { setStatus("success"); setForm({ name: "", email: "", subject: "", message: "" }); setTouched({ name: false, email: false, subject: false, message: false }); setErrors({ name: false, email: false, subject: false, message: false }); }
      else setStatus("error");
    } catch { setStatus("error"); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="topics" role="group" aria-label="What is it about?">
        <span>Available for</span>
        {["Freelance Projects", "Consulting", "Full-time Roles", "Remote Work"].map(t => (
          <button key={t} type="button" className={form.subject === t ? "on" : ""} aria-pressed={form.subject === t} onClick={() => { setForm(f => ({ ...f, subject: t })); setErrors(er => ({ ...er, subject: false })); }}>{t}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="contact-form-grid">
        <FloatInput dark={dark} name="name"    placeholder="Your name"      value={form.name}    onChange={handleChange} onBlur={handleBlur} error={errors.name} />
        <FloatInput dark={dark} name="email"   placeholder="your@email.com" value={form.email}   onChange={handleChange} onBlur={handleBlur} error={errors.email} type="email" />
      </div>
      <FloatInput   dark={dark} name="subject" placeholder="Subject"        value={form.subject} onChange={handleChange} onBlur={handleBlur} error={errors.subject} />
      <FloatTextarea dark={dark} name="message" placeholder="Your message…" value={form.message} onChange={handleChange} onBlur={handleBlur} error={errors.message} />
      <div style={{ display: "flex", alignItems: "center", gap: 14, minHeight: 38 }}>
        {flying ? (
          <PaperPlane onDone={() => setFlying(false)} />
        ) : (
          <button onClick={handleSubmit} disabled={status === "sending"} style={{ background: dark ? "#fff" : "#121212", color: dark ? "#121212" : "#fff", border: "none", borderRadius: 50, padding: "11px 26px", fontFamily: "'Open Sans',sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer", opacity: status === "sending" ? 0.6 : 1, position: "relative", overflow: "hidden" }}>
            {status === "sending" ? "Sending…" : "Send Message →"}
          </button>
        )}
        {status === "success" && !flying && <span style={{ fontSize: 12, color: "#22c55e" }}>✓ Message sent!</span>}
        {status === "error"   && !flying && <span style={{ fontSize: 12, color: "#e06c75" }}>Something went wrong.</span>}
      </div>
    </div>
  );
}


/* ─── HERO COLOR PAIRS ─── */
const heroPairs = (ink, [a, b, c, d, e]) => [[ink, a], [b, ink], [c, d], [a, ink], [ink, b], [d, c], [e, a], [ink, d]];
const HERO_COLOR_PAIRS_DARK = heroPairs("#ffffff", BRIGHT);
const HERO_COLOR_PAIRS_LIGHT = heroPairs("#121212", DEEP);

const GLITCH_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&";

function useGlitchText(target) {
  const [display, setDisplay] = useState(target);
  const rafRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 18;
    const len = Math.max(target.length, display.length);

    function tick() {
      frame++;
      const progress = frame / totalFrames;
      const resolved = Math.floor(progress * target.length);
      let next = "";
      for (let i = 0; i < len; i++) {
        if (i < resolved) {
          next += target[i] ?? "";
        } else if (i < target.length) {
          next += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        } else {
          next += "";
        }
      }
      setDisplay(next);
      if (frame < totalFrames) rafRef.current = setTimeout(tick, 28);
      else setDisplay(target);
    }

    rafRef.current = setTimeout(tick, 0);
    return () => clearTimeout(rafRef.current);
  }, [target]);

  return display;
}

function HeroTitle({ dark, roleIdx, roleVisible }) {
  const pairs = dark ? HERO_COLOR_PAIRS_DARK : HERO_COLOR_PAIRS_LIGHT;
  const [w1pair, setW1pair] = useState(0);
  const [w2pair, setW2pair] = useState(3);
  const [w1vis,  setW1vis]  = useState(true);
  const [w2vis,  setW2vis]  = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setW1vis(false);
      setTimeout(() => { setW1pair(i => (i + 1) % pairs.length); setW1vis(true); }, 350);
    }, 2400);
    return () => clearInterval(t);
  }, [pairs.length]);

  useEffect(() => {
    let t2;
    const delay = setTimeout(() => {
      t2 = setInterval(() => {
        setW2vis(false);
        setTimeout(() => { setW2pair(i => (i + 1) % pairs.length); setW2vis(true); }, 350);
      }, 3100);
    }, 1200);
    return () => { clearTimeout(delay); clearInterval(t2); };
  }, [pairs.length]);

  const role = ROLES[roleIdx];
  const word1 = role.split(" ")[0];
  const word2 = role.split(" ").slice(1).join(" ");
  const color1 = pairs[w1pair][0];
  const color2 = pairs[w2pair][1];

  const glitchWord1 = useGlitchText(word1);
  const glitchWord2 = useGlitchText(word2);

  const baseStyle = {
    fontFamily: "'Fira Code',monospace",
    fontSize: "clamp(52px, min(8vw, 12svh), 96px)",
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "-0.02em",
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", opacity: 0, animation: "fadeSlideUp 0.7s cubic-bezier(0.22,1,0.36,1) 0.2s forwards" }}>
        <div className="hero-title-size" style={{ ...baseStyle, color: color1, opacity: (roleVisible && w1vis) ? 1 : 0, transform: (roleVisible && w1vis) ? "none" : "translateY(10px)", transition: "opacity 0.38s cubic-bezier(0.22,1,0.36,1), transform 0.38s cubic-bezier(0.22,1,0.36,1), color 0.55s cubic-bezier(0.22,1,0.36,1)", willChange: "color, opacity, transform" }}>
          {glitchWord1}
        </div>
      </div>
      <div className="hero-title-size hero-word2" style={{ ...baseStyle, color: color2, textAlign: "right", opacity: (roleVisible && w2vis) ? 1 : 0, transform: (roleVisible && w2vis) ? "none" : "translateY(10px)", transition: "opacity 0.38s cubic-bezier(0.22,1,0.36,1), transform 0.38s cubic-bezier(0.22,1,0.36,1), color 0.55s cubic-bezier(0.22,1,0.36,1)", willChange: "color, opacity, transform", animation: "fadeSlideUp 0.7s cubic-bezier(0.22,1,0.36,1) 0.3s both" }}>
        {glitchWord2}
      </div>
    </>
  );
}


/* ─── CUSTOM CURSOR ─── */
function CustomCursor() {
  const dotRef  = useRef(null);
  const ringRef = useRef(null);
  const pos     = useRef({ x: -100, y: -100 });
  const ring    = useRef({ x: -100, y: -100 });
  const hovering = useRef(false);
  const rafId   = useRef(null);

  useEffect(() => {
    const onMove = e => { pos.current = { x: e.clientX, y: e.clientY }; };
    const onOver = e => {
      const t = e.target.closest('a,button,[data-magnetic]');
      hovering.current = !!t;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);

    function tick() {
      rafId.current = requestAnimationFrame(tick);
      const dot  = dotRef.current;
      const rng  = ringRef.current;
      if (!dot || !rng) return;
      dot.style.transform  = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;
      ring.current.x += (pos.current.x - ring.current.x) * 0.12;
      ring.current.y += (pos.current.y - ring.current.y) * 0.12;
      rng.style.transform  = `translate(${ring.current.x - 20}px, ${ring.current.y - 20}px) scale(${hovering.current ? 1.8 : 1})`;
      rng.style.opacity    = hovering.current ? "0.6" : "0.35";
      rng.style.borderColor = hovering.current ? "var(--white)" : "var(--mid)";
    }
    tick();
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <>
      <div ref={dotRef}  style={{ position:"fixed", top:0, left:0, width:8,  height:8,  borderRadius:"50%", background:"var(--white)", pointerEvents:"none", zIndex:9999, transition:"opacity 0.2s" }} />
      <div ref={ringRef} style={{ position:"fixed", top:0, left:0, width:40, height:40, borderRadius:"50%", border:"1.5px solid var(--mid)", pointerEvents:"none", zIndex:9998, transition:"transform 0.08s linear, opacity 0.2s, border-color 0.2s, scale 0.25s cubic-bezier(0.22,1,0.36,1)" }} />
    </>
  );
}

/* ─── READING PROGRESS BAR ─── */
function ReadingProgress({ dark }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const h = () => {
      const el  = document.documentElement;
      const sc  = window.scrollY;
      const max = el.scrollHeight - el.clientHeight;
      setPct(max > 0 ? (sc / max) * 100 : 0);
    };
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <div style={{ position:"fixed", top:0, left:0, right:0, height:2, zIndex:9997, background:"transparent", pointerEvents:"none" }}>
      <div style={{ height:"100%", width:`${pct}%`, background: dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.4)", transition:"width 0.1s linear", borderRadius:"0 1px 1px 0" }} />
    </div>
  );
}

/* ─── RIPPLE ─── */
function useRipple() {
  const [ripples, setRipples] = useState([]);
  const fire = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const id = Date.now();
    setRipples(r => [...r, { id, x, y }]);
    setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 900);
  };
  const layer = (
    <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", borderRadius:"inherit" }}>
      {ripples.map(rp => (
        <span key={rp.id} style={{
          position:"absolute", left: rp.x, top: rp.y,
          width:8, height:8, borderRadius:"50%",
          background:"rgba(255,255,255,0.18)",
          transform:"translate(-50%,-50%) scale(0)",
          animation:"rippleOut 0.9s cubic-bezier(0.22,1,0.36,1) forwards",
          pointerEvents:"none",
        }} />
      ))}
    </div>
  );
  return [fire, layer];
}

/* ─── 3D TILT CARD ─── */

/* ─── MAGNETIC BUTTON ─── */
function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null);
  const onMove = e => {
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    ref.current.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
  };
  const onLeave = () => { ref.current.style.transform = "translate(0,0)"; };
  return (
    <div ref={ref} style={{ display:"inline-flex", transition:"transform 0.4s cubic-bezier(0.22,1,0.36,1)" }}
      onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

/* ─── TERMINAL ─── */
const CONTACT_STEPS = ["name","email","subject","message"];

const ALL_COMMANDS = ["help","message","contact","about","projects","articles","skills","whoami","banner","open","theme","resume","date","time","echo","sudo","rm","hack","coffee","dino","clear","close","exit"];

const ASCII_BANNER = [
  " ██████╗  █████╗  ██████╗ ██╗  ██╗██╗   ██╗██╗",
  " ██╔══██╗██╔══██╗██╔════╝ ██║  ██║██║   ██║██║",
  " ██████╔╝███████║██║  ███╗███████║██║   ██║██║",
  " ██╔══██╗██╔══██║██║   ██║██╔══██║██║   ██║██║",
  " ██║  ██║██║  ██║╚██████╔╝██║  ██║╚██████╔╝███████╗",
  " ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ ╚═╝  ╚═╝╚═════╝ ╚══════╝",
  "",
  " Integration Engineer · Chennai",
];

function Terminal({ onClose, dark, onThemeToggle, onDinoOpen, onPatch }) {
  const BOOT_LINES = [
    { type:"ban", text: ASCII_BANNER[0] },
    { type:"ban", text: ASCII_BANNER[1] },
    { type:"ban", text: ASCII_BANNER[2] },
    { type:"ban", text: ASCII_BANNER[3] },
    { type:"ban", text: ASCII_BANNER[4] },
    { type:"ban", text: ASCII_BANNER[5] },
    { type:"ban", text: ASCII_BANNER[6] },
    { type:"out", text: ASCII_BANNER[7] },
    { type:"out", text: "" },
    { type:"sys", text: '  Type "help" for available commands.' },
  ];

  const [lines,        setLines]       = useState([]);
  const [input,        setInput]       = useState("");
  const [hist,         setHist]        = useState([]);
  const [hIdx,         setHIdx]        = useState(-1);
  const [contactMode,  setContactMode] = useState(null);
  const [contactData,  setContactData] = useState({ name:"", email:"", subject:"", message:"" });
  const [sending,      setSending]     = useState(false);
  const [tabMatches,   setTabMatches]  = useState([]);
  const [hackMode,     setHackMode]    = useState(false);
  const [ache,         setAche]        = useState(0);
  const endRef   = useRef(null);
  const inputRef = useRef(null);
  const timers   = useRef([]);

  /* ── Typewriter: adds lines one by one with a delay ── */
  const typeLines = (newLines, delay = 32) => {
    newLines.forEach((line, idx) => {
      const t = setTimeout(() => {
        setLines(l => [...l, line]);
      }, idx * delay);
      timers.current.push(t);
    });
  };

  /* ── Immediate: add all lines at once ── */
  const addImmediate = (newLines) => {
    setLines(l => [...l, ...newLines]);
  };

  /* Boot */
  useEffect(() => {
    typeLines(BOOT_LINES, 40);
    setTimeout(() => inputRef.current?.focus(), 0);
    return () => timers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [lines]);

  /* ── Tab completion ── */
  const handleTab = () => {
    const val = input.trim().toLowerCase();
    if (!val) return;
    const matches = ALL_COMMANDS.filter(c => c.startsWith(val));
    if (matches.length === 1) {
      setInput(matches[0]);
      setTabMatches([]);
    } else if (matches.length > 1) {
      setTabMatches(matches);
      addImmediate([{ type:"sys", text: "  " + matches.join("   ") }]);
    }
  };

  /* ── Contact field prompts ── */
  const fieldPrompt = (step) => ({
    name:    "  👤 Your name:",
    email:   "  📧 Your email:",
    subject: "  📋 Subject:",
    message: "  💬 Message:",
  }[step]);

  /* ── Submit via EmailJS (same service as ContactForm) ── */
  const submitContact = async (data) => {
    setSending(true);
    addImmediate([{ type:"sys", text:"" }, { type:"sys", text:"  ✈️  Sending your message..." }]);
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id:  EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id:     EMAILJS_PUBLIC_KEY,
          template_params: {
            from_name:  data.name,
            from_email: data.email,
            subject:    data.subject,
            message:    data.message,
          },
        }),
      });
      if (res.ok) {
        typeLines([
          { type:"ok",  text:"  ✓ Message sent! I'll get back to you soon." },
          { type:"sys", text:"  Closing terminal..." },
        ], 40);
        setTimeout(onClose, 2200);
      } else {
        addImmediate([{ type:"err", text:"  ✗ Failed to send. Check your EmailJS keys." }]);
        setSending(false);
      }
    } catch {
      addImmediate([{ type:"err", text:"  ✗ Network error. Please try the contact form." }]);
      setSending(false);
    }
  };

  /* ── Contact step handler ── */
  const runContactStep = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      addImmediate([
        { type:"err", text:`  ✗ This field cannot be empty.` },
        { type:"sys", text: fieldPrompt(contactMode) },
      ]);
      return;
    }
    if (contactMode === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      addImmediate([
        { type:"err", text:"  ✗ Invalid email address." },
        { type:"sys", text: fieldPrompt("email") },
      ]);
      return;
    }
    addImmediate([{ type:"in", text:`  ${trimmed}` }]);
    const updated = { ...contactData, [contactMode]: trimmed };
    setContactData(updated);
    const idx  = CONTACT_STEPS.indexOf(contactMode);
    const next = CONTACT_STEPS[idx + 1];
    if (next) {
      setContactMode(next);
      addImmediate([{ type:"sys", text: fieldPrompt(next) }]);
    } else {
      setContactMode(null);
      typeLines([
        { type:"sys", text:"" },
        { type:"sys", text:"  ┌─ Review ───────────────────────────────────┐" },
        { type:"out", text:`  │  Name    › ${updated.name}` },
        { type:"out", text:`  │  Email   › ${updated.email}` },
        { type:"out", text:`  │  Subject › ${updated.subject}` },
        { type:"out", text:`  │  Message › ${updated.message}` },
        { type:"sys", text:"  └────────────────────────────────────────────┘" },
      ], 30);
      setTimeout(() => submitContact(updated), 500);
    }
  };

  /* ── Hack easter egg ── */
  const runHack = () => {
    setHackMode(true);
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*";
    let count = 0;
    const interval = setInterval(() => {
      const line = Array.from({ length: 48 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
      addImmediate([{ type:"hack", text: "  " + line }]);
      count++;
      if (count >= 18) {
        clearInterval(interval);
        setHackMode(false);
        addImmediate([
          { type:"ok",  text:"  ACCESS GRANTED. Just kidding 😄" },
          { type:"out", text:"  Nice try though." },
        ]);
      }
    }, 80);
  };

  /* ── Main command runner ── */
  const run = (cmd) => {
    const trimmed = cmd.trim();
    const lower   = trimmed.toLowerCase();
    setTabMatches([]);

    if (contactMode) {
      runContactStep(trimmed);
      setInput(""); setHIdx(-1);
      return;
    }

    addImmediate([{ type:"in", text:`~ % ${trimmed}` }]);
    setHist(h => [trimmed, ...h.slice(0, 19)]);
    setHIdx(-1);
    setInput("");
    if (!trimmed) return;

    /* ── commands ── */
    if (lower === "close" || lower === "exit") { setTimeout(onClose, 180); return; }
    if (lower === "clear") { setLines([]); return; }

    if (lower === "help") {
      typeLines([
        { type:"sys", text:"  Commands:" },
        { type:"out", text:"  message            send me a message" },
        { type:"out", text:"  whoami             who is Raghul?" },
        { type:"out", text:"  banner             show ASCII banner" },
        { type:"out", text:"  skills             tech proficiency" },
        { type:"out", text:"  open <github|linkedin|instagram|resume>  open link" },
        { type:"out", text:"  theme <dark|light>  toggle site theme" },
        { type:"out", text:"  resume             open resume PDF" },
        { type:"out", text:"  date / time        current date & time" },
        { type:"out", text:"  echo <text>        echo text" },
        { type:"out", text:"  about / projects / articles  navigate" },
        { type:"out", text:"  dino               🦕 " },
        { type:"out", text:"  hack               👾 " },
        { type:"out", text:"  coffee             ☕ " },
        { type:"out", text:"  sudo               🤫 " },
        { type:"out", text:"  clear              clear terminal" },
        { type:"out", text:"  close / exit       close terminal" },
        { type:"sys", text:"  Tip: Tab to autocomplete · ↑↓ for history" },
      ], 22);
      return;
    }

    if (lower === "banner") {
      typeLines(ASCII_BANNER.map((t, i) => ({ type: i < 6 ? "ban" : "out", text: t })), 40);
      return;
    }

    if (lower === "whoami") {
      typeLines([
        { type:"sys", text:"  raghul@portfolio" },
        { type:"out", text:"  ─────────────────────────────────────" },
        { type:"out", text:"  Name    : Raghul Prasanth S P" },
        { type:"out", text:"  Role    : Integration Engineer & Full-Stack Developer" },
        { type:"out", text:"  Based   : Chennai, India" },
        { type:"out", text:"  Stack   : Golang · React · Node.js · PostgreSQL" },
        { type:"out", text:"  Current : Integration Engineer @ Complyance" },
        { type:"out", text:"  Loves   : Clean code, great UX, late nights ☕" },
        { type:"out", text:"  ─────────────────────────────────────" },
      ], 30);
      return;
    }

    if (lower === "message" || lower === "contact") {
      setContactData({ name:"", email:"", subject:"", message:"" });
      setContactMode("name");
      typeLines([
        { type:"sys", text:"" },
        { type:"sys", text:"  📬 New message to Raghul" },
        { type:"sys", text:"  ─────────────────────────────────────" },
        { type:"sys", text: fieldPrompt("name") },
      ], 30);
      return;
    }

    if (lower === "skills") {
      typeLines([
        { type:"sys", text:"  Core stack:" },
        ...STACK.map(s => ({ type:"out", text:`  ${s.title.padEnd(12)}${s.items.join(", ")}` })),
      ], 28);
      return;
    }

    if (lower === "resume" || lower === "open resume") {
      window.open(RESUME_LINK, "_blank");
      addImmediate([{ type:"ok", text:"  ✓ Opened resume in new tab." }]);
      setTimeout(onClose, 900);
      return;
    }

    if (lower.startsWith("open ")) {
      const target = lower.slice(5).trim();
      const links = {
        github:    "https://github.com/Raghul-18",
        linkedin:  "https://www.linkedin.com/in/raghul-prasanth/",
        instagram: "https://www.instagram.com/rag.hul._/",
        resume:    RESUME_LINK,
      };
      if (links[target]) {
        window.open(links[target], "_blank");
        addImmediate([{ type:"ok", text:`  ✓ Opened ${target} in new tab.` }]);
        setTimeout(onClose, 900);
      } else {
        addImmediate([{ type:"err", text:`  ✗ Unknown target "${target}". Try: github, linkedin, instagram, resume` }]);
      }
      return;
    }

    if (lower.startsWith("theme ")) {
      const t = lower.slice(6).trim();
      if (t === "dark" || t === "light") {
        onThemeToggle(t === "dark");
        addImmediate([{ type:"ok", text:`  ✓ Theme set to ${t}.` }]);
        setTimeout(onClose, 700);
      } else {
        addImmediate([{ type:"err", text:'  ✗ Usage: theme dark | theme light' }]);
      }
      return;
    }

    if (lower === "date") {
      addImmediate([{ type:"out", text:`  ${new Date().toDateString()}` }]);
      return;
    }
    if (lower === "time") {
      addImmediate([{ type:"out", text:`  ${new Date().toLocaleTimeString()}` }]);
      return;
    }

    if (lower.startsWith("echo ")) {
      addImmediate([{ type:"out", text:`  ${trimmed.slice(5)}` }]);
      return;
    }

    if (lower === "about")    { document.getElementById("about")?.scrollIntoView({ behavior:"smooth" });    addImmediate([{ type:"out", text:"→ Scrolling to About..." }]);    setTimeout(onClose, 700); return; }
    if (lower === "projects") { document.getElementById("projects")?.scrollIntoView({ behavior:"smooth" }); addImmediate([{ type:"out", text:"→ Scrolling to Projects..." }]); setTimeout(onClose, 700); return; }
    if (lower === "articles") { document.getElementById("articles")?.scrollIntoView({ behavior:"smooth" }); addImmediate([{ type:"out", text:"→ Scrolling to Articles..." }]); setTimeout(onClose, 700); return; }

    if (lower === "dino") {
      addImmediate([{ type:"ok", text:"  🦕  Launching Dino Run..." }]);
      setTimeout(() => { onClose(); onDinoOpen(); }, 600);
      return;
    }

    if (lower === "coffee") {
      typeLines([
        { type:"out", text:"  ☕  Brewing..." },
        { type:"out", text:"  Raghul runs on coffee and late-night debugging sessions." },
        { type:"out", text:"  Current caffeine level: ████████░░  80%" },
      ], 60);
      return;
    }

    if (lower === "hack") {
      addImmediate([{ type:"sys", text:"  Initialising hack sequence..." }]);
      setTimeout(runHack, 400);
      return;
    }

    if (lower.startsWith("sudo")) {
      addImmediate([{ type:"err", text:"  sudo: permission denied. Nice try 😄" }]);
      return;
    }

    if (lower.startsWith("rm ")) {
      addImmediate([{ type:"err", text:"  rm: cannot remove '/': you wish 😂" }]);
      return;
    }

    if (lower === "patch") {
      setAche(2);
      addImmediate([{ type:"sys", text:"  Bzzt?" }]);
      timers.current.push(setTimeout(onPatch, 1100));
      return;
    }

    /* Each wrong command charges Patch up. The third is too much. */
    const worse = Math.min(ache + 1, 3);
    setAche(worse);
    addImmediate([
      { type:"err", text:`  command not found: ${trimmed}. Type "help".` },
      ...(worse === 2 ? [{ type:"sys", text:"  Patch is getting tangled up." }] : []),
      ...(worse === 3 ? [{ type:"sys", text:"  Bzzt... bzzt... SURGE!" }] : []),
    ]);
    if (worse === 3) timers.current.push(setTimeout(onPatch, 1100));
  };

  const onKey = e => {
    if (sending || hackMode) return;
    if (e.key === "Enter")  { run(input); }
    if (e.key === "Tab")    { e.preventDefault(); handleTab(); }
    if (e.key === "ArrowUp"   && !contactMode) { const i = Math.min(hIdx+1, hist.length-1); setHIdx(i); setInput(hist[i] || ""); }
    if (e.key === "ArrowDown" && !contactMode) { const i = Math.max(hIdx-1, -1); setHIdx(i); setInput(i === -1 ? "" : hist[i]); }
    if (e.key === "Escape") {
      if (contactMode) { setContactMode(null); setContactData({ name:"", email:"", subject:"", message:"" }); addImmediate([{ type:"err", text:"  ✗ Message cancelled." }]); }
      else onClose();
    }
  };

  const lineColor = (type) => {
    if (type === "in")   return BRIGHT[0];
    if (type === "sys")  return "#fbbf24";
    if (type === "ok")   return "#34d399";
    if (type === "err")  return "#f87171";
    if (type === "ban")  return "#7dd3fc";
    if (type === "hack") return "#22c55e";
    return "#e2e8f0";
  };

  return (
    <div className="term" style={{ position:"fixed", inset:0, zIndex:9990, background:"rgba(0,0,0,0.88)", display:"flex", alignItems:"center", justifyContent:"center" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ width:"min(700px,98vw)", background:"#0a0a0a", borderRadius:16, border:"1px solid rgba(255,255,255,0.1)", overflow:"hidden", boxShadow:"0 40px 100px rgba(0,0,0,0.8)", display:"flex", flexDirection:"column", maxHeight:"92vh", position:"relative" }}>

        {/* ── title bar ── */}
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"12px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)", background:"rgba(255,255,255,0.025)", flexShrink:0 }}>
          {["#f87171","#fbbf24","#34d399"].map(c => (
            <span key={c} style={{ width:12, height:12, borderRadius:"50%", background:c, cursor: c==="#f87171"?"pointer":"default", flexShrink:0 }}
              onClick={c==="#f87171" ? onClose : undefined} />
          ))}
          <span style={{ marginLeft:8, fontSize:12, color:"#6b7280", fontFamily:"'Fira Code',monospace" }}>
            raghul@portfolio:~{contactMode ? ` [msg·${contactMode}]` : ""}
          </span>
          <span style={{ marginLeft:"auto", fontSize:11, color:"#374151", fontFamily:"'Fira Code',monospace" }}>
            {hackMode ? "● HACKING" : "● zsh"}
          </span>
          <button className="term-close" onClick={onClose} aria-label="Close the terminal">✕</button>
        </div>

        {/* ── output ── */}
        <div style={{ flex:1, overflowY:"auto", padding:"14px 16px", fontFamily:"'Fira Code',monospace", fontSize:"clamp(10px,2.5vw,13px)", lineHeight:1.9, minHeight:0, overflowX:"auto", wordBreak:"break-all", WebkitOverflowScrolling:"touch" }}>
          {lines.map((l, i) => (
            <div key={i} className={l.type === "ban" ? "terminal-ban" : ""} style={{ color: lineColor(l.type), whiteSpace: l.type === "ban" ? "pre" : "pre-wrap", fontWeight: l.type === "ban" ? 700 : 400, fontSize: l.type === "ban" ? "clamp(7px,1.6vw,13px)" : undefined }}>{l.text}</div>
          ))}
          {/* blinking cursor line */}
          <div style={{ display:"flex", alignItems:"center", height:20 }}>
            <span style={{ display:"inline-block", width:8, height:15, background:BRIGHT[0], opacity:1, animation:"pulse 1.1s step-end infinite", borderRadius:1 }} />
          </div>
          <div ref={endRef} />
        </div>

        {ache > 0 && !contactMode && <PatchPeek ache={ache} />}

        {/* ── input ── */}
        <div style={{ position:"relative", zIndex:1, display:"flex", alignItems:"center", gap:10, padding:"12px 20px", borderTop:"1px solid rgba(255,255,255,0.07)", background: contactMode ? "rgba(52,211,153,0.04)" : "rgba(167,139,250,0.03)", flexShrink:0, transition:"background 0.3s" }}>
          <span style={{ color: contactMode ? "#34d399" : BRIGHT[0], fontFamily:"'Fira Code',monospace", fontSize:13, flexShrink:0 }}>
            {contactMode ? `[${contactMode}] ›` : "~ %"}
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => { setInput(e.target.value); setTabMatches([]); }}
            onKeyDown={onKey}
            disabled={sending || hackMode}
            style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#f1f5f9", fontFamily:"'Fira Code',monospace", fontSize:13, caretColor: contactMode ? "#34d399" : BRIGHT[0], opacity: (sending || hackMode) ? 0.4 : 1 }}
            placeholder={contactMode ? `enter your ${contactMode}…` : (TOUCH ? "type a command…" : "type a command… (Tab to complete)")}
            autoComplete="off" spellCheck="false"
          />
        </div>

        {/* ── tab completions ── */}
        {tabMatches.length > 1 && (
          <div style={{ padding:"6px 20px 10px", fontFamily:"'Fira Code',monospace", fontSize:12, color:"#6b7280", borderTop:"1px solid rgba(255,255,255,0.04)", display:"flex", gap:16, flexWrap:"wrap" }}>
            {tabMatches.map(m => <span key={m} style={{ color:BRIGHT[0] }}>{m}</span>)}
          </div>
        )}
      </div>
    </div>
  );
}



/* ─── COUNT UP ─── */
function CountUp({ target, suffix = "", duration = 1800 }) {
  const [count, setCount] = useState(() => (typeof document === "undefined" ? target : 0)); // the real number while pre-rendering
  const [ref, visible] = useFadeIn();
  const started = useRef(false);
  useEffect(() => {
    if (!visible || started.current) return;
    started.current = true;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(ease * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [visible]);
  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── TIMEZONE WIDGET ─── */
function TimezoneWidget() {
  const [localTime,   setLocalTime]   = useState("");
  const [istTime,     setIstTime]     = useState("");
  const [isWorkHours, setIsWorkHours] = useState(false);
  const [dayPos,      setDayPos]      = useState(0);
  const [tzLabel,     setTzLabel]     = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();

      // Visitor local time
      const local = now.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", hour12:true });
      setLocalTime(local);

      // Detect visitor timezone label (e.g. "EST", "GMT+1")
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const short = now.toLocaleTimeString("en-US", { timeZoneName:"short" }).split(" ").pop();
        setTzLabel(short || tz);
      } catch { setTzLabel(""); }

      // IST time for working hours check
      const istHourStr = now.toLocaleString("en-IN", { timeZone:"Asia/Kolkata", hour:"numeric", hour12:false });
      const istH = parseInt(istHourStr);
      setIsWorkHours(istH >= 9 && istH < 22);
      setDayPos((((now.getTime() / 60000 + 330) % 1440) / 1440) * 100);

      // Show IST time too
      const ist = now.toLocaleTimeString("en-IN", { timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit", hour12:true });
      setIstTime(ist);
    };
    update();
    const t = setInterval(update, 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:12 }}>
      <span style={{ width:8, height:8, borderRadius:"50%", background: isWorkHours ? "#22c55e" : "#f59e0b", flexShrink:0, animation:"pulse 2s infinite" }} />
      <div style={{ display:"flex", flexDirection:"column", gap:2, flex:1, minWidth:0 }}>
        <span style={{ fontSize:12, color:"var(--white)", fontFamily:"'Fira Code',monospace" }}>
          {isWorkHours ? "Available now" : "Outside work hours"} · Chennai, IN
        </span>
        <span style={{ fontSize:11, color:"var(--mid)", fontFamily:"'Fira Code',monospace" }}>
          Your time: {localTime}{tzLabel ? ` (${tzLabel})` : ""} · IST: {istTime} · Usually responds within 24hrs
        </span>
      </div>
      <div className="day" aria-hidden="true">
        <div className="day-bar"><i style={{ left: `${dayPos}%` }} /></div>
        <div className="day-hours"><span>9am</span><span>10pm</span></div>
      </div>
    </div>
  );
}

/* ─── FLOATING LABEL INPUT ─── */
// function FloatInput({ name, placeholder, value, onChange, type="text", dark }) {
//   const [focused, setFocused] = useState(false);
//   const filled = value.length > 0;
//   const active = focused || filled;
//   const bg = dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)";
//   const borderC = focused ? (dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)") : (dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)");
//   return (
//     <div style={{ position:"relative", width:"100%" }}>
//       <label style={{ position:"absolute", left:14, top: active ? 6 : "50%", transform: active ? "none" : "translateY(-50%)", fontSize: active ? 10 : 13, color: focused ? (dark?"rgba(255,255,255,0.7)":"rgba(0,0,0,0.5)") : "var(--mid)", transition:"all 0.2s cubic-bezier(0.22,1,0.36,1)", pointerEvents:"none", fontFamily:"'Open Sans',sans-serif", zIndex:1 }}>
//         {placeholder}
//       </label>
//       <input name={name} type={type} value={value} onChange={onChange}
//         onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
//         style={{ width:"100%", background:bg, border:`1px solid ${borderC}`, borderRadius:10, padding: active ? "22px 14px 8px" : "14px 14px", color: dark?"#f5f5f5":"#121212", fontSize:13, fontFamily:"'Open Sans',sans-serif", outline:"none", transition:"border-color 0.2s, padding 0.2s", boxSizing:"border-box" }} />
//     </div>
//   );
// }
// function FloatTextarea({ name, placeholder, value, onChange, dark }) {
//   const [focused, setFocused] = useState(false);
//   const filled = value.length > 0;
//   const active = focused || filled;
//   const bg = dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)";
//   const borderC = focused ? (dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)") : (dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)");
//   return (
//     <div style={{ position:"relative", width:"100%" }}>
//       <label style={{ position:"absolute", left:14, top: active ? 8 : 14, fontSize: active ? 10 : 13, color: focused ? (dark?"rgba(255,255,255,0.7)":"rgba(0,0,0,0.5)") : "var(--mid)", transition:"all 0.2s cubic-bezier(0.22,1,0.36,1)", pointerEvents:"none", fontFamily:"'Open Sans',sans-serif", zIndex:1 }}>
//         {placeholder}
//       </label>
//       <textarea name={name} value={value} onChange={onChange}
//         onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
//         style={{ width:"100%", background:bg, border:`1px solid ${borderC}`, borderRadius:10, padding: active ? "26px 14px 10px" : "14px", color: dark?"#f5f5f5":"#121212", fontSize:13, fontFamily:"'Open Sans',sans-serif", outline:"none", resize:"vertical", minHeight:120, transition:"border-color 0.2s", boxSizing:"border-box" }} />
//     </div>
//   );
// }

/* ─── PAPER AIRPLANE SEND ─── */
function PaperPlane({ onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.animate([
      { transform:"translate(0,0) rotate(0deg)",   opacity:1 },
      { transform:"translate(180px,-120px) rotate(25deg)", opacity:1, offset:0.6 },
      { transform:"translate(420px,-60px) rotate(15deg)",  opacity:0 },
    ], { duration:800, easing:"cubic-bezier(0.22,1,0.36,1)", fill:"forwards" }).onfinish = onDone;
  }, []);
  return (
    <span ref={ref} style={{ display:"inline-block", fontSize:18, pointerEvents:"none" }}>✈️</span>
  );
}

/* ─── MAIN APP ─── */
export default function Portfolio() {
  const [dark, setDark]               = useState(() => typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)").matches : true);
  const [menuOpen, setMenuOpen]       = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  /* Opening animation: play, then reveal the page, then done */
  const [intro, setIntro] = useState(() => (matchMedia("(prefers-reduced-motion: reduce)").matches || scrollY > 100 || location.hash ? "off" : "play"));
  const [role, setRole] = useState(WORK[0].id);
  const [articlePage, setArticlePage]     = useState(0);
  const [heroSlide, setHeroSlide]         = useState(0);
  const [roleIdx, setRoleIdx]         = useState(0);
  const [roleVisible, setRoleVisible] = useState(true);
  const [dinoOpen, setDinoOpen]           = useState(false);
  const [terminalOpen, setTerminalOpen]   = useState(false);
  const [patch, setPatch]             = useState(false);
  const [scrollPct, setScrollPct]         = useState(0);
  const [mousePos, setMousePos]           = useState({ x: 0, y: 0 });
  const [activeTag, setActiveTagState]    = useState(null);
  const setActiveTag = t => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) setActiveTagState(t);
    else document.startViewTransition(() => flushSync(() => setActiveTagState(t)));
  };
  const phone = useMedia("(max-width: 900px)");
  const [stackRef, card, goCard] = useSwipe(activeTag);
  const heroRef = useRef(null);

  const theme = dark
    ? { "--black":"#121212","--dark":"#3D3D3D","--mid":"#A6A6A6","--light":"#F5F5F5","--white":"#ffffff","--bg":"#121212","--text":"#F5F5F5" }
    : { "--black":"#f5f5f5","--dark":"#d0d0d0","--mid":"#666","--light":"#1a1a1a","--white":"#121212","--bg":"#f0f0f0","--text":"#121212" };

  /* Role glitch cycle: the current job stays up longest */
  useEffect(() => {
    let swap = 0;
    const t = setTimeout(() => {
      setRoleVisible(false);
      swap = setTimeout(() => { setRoleIdx((roleIdx + 1) % ROLES.length); setRoleVisible(true); }, 80);
    }, roleIdx === 0 ? 9000 : 3200);
    return () => { clearTimeout(t); clearTimeout(swap); };
  }, [roleIdx]);

  /* Scroll: active nav + scroll-to-top visibility */
  useEffect(() => {
    const handler = () => {
      const ids = ["hero","about","work","projects","contact"];
      let cur = "hero";
      ids.forEach(id => { const el = document.getElementById(id); if (el && window.scrollY >= el.offsetTop - 120) cur = id; });
      setActiveSection(cur);
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);


  /* Coming back from a project's site lands on the projects */
  useEffect(() => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (!target) return;
    /* stay on it while fonts and pictures settle, until the visitor moves */
    const land = () => target.scrollIntoView({ behavior: "instant" }), size = new ResizeObserver(land), moves = ["wheel", "touchstart", "pointerdown", "keydown"];
    const stop = () => { size.disconnect(); clearTimeout(end); moves.forEach(m => removeEventListener(m, stop)); };
    const end = setTimeout(stop, 2500);
    land(); size.observe(document.body);
    moves.forEach(m => addEventListener(m, stop, { passive: true }));
    return stop;
  }, []);

  /* Terminal shortcut: press "/" */
  useEffect(() => {
    const onKey = e => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        setTerminalOpen(t => !t);
      }
      if (e.key === "Escape") setTerminalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Project cards settle back as the next one slides over them */
  useEffect(() => {
    let raf = 0;
    const settle = () => {
      raf = 0;
      const slots = [...document.querySelectorAll(".project-slot")];
      slots.forEach((el, i) => {
        const b = el.getBoundingClientRect(), next = slots[i + 1]?.getBoundingClientRect();
        const cover = next ? Math.max(0, Math.min(1, (b.bottom - next.top) / b.height)) : 0;
        el.style.setProperty("--cover", cover.toFixed(3));
      });
    };
    const h = () => { if (!raf) raf = requestAnimationFrame(settle); };
    settle();
    window.addEventListener("scroll", h, { passive: true });
    window.addEventListener("resize", h);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", h); window.removeEventListener("resize", h); };
  }, [activeTag]);

  /* Mouse tracking for spotlight */
  useEffect(() => {
    const h = e => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", h, { passive: true });
    return () => window.removeEventListener("mousemove", h);
  }, []);

  /* System dark mode */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const h = e => setDark(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  /* Hidden: go to the QR code, then let Patch loose on it */
  const callPatch = () => {
    const qr = document.querySelector(".snake");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !qr) return; // it just stands there, puzzled
    setTerminalOpen(false); setMenuOpen(false);
    if (patch) return;
    const box = qr.getBoundingClientRect(), bottom = box.bottom + scrollY;
    window.scrollTo({ top: bottom <= innerHeight ? 0 : box.top + scrollY - (innerHeight - box.height) / 2, behavior: "smooth" });
    setPatch(true);
  };

  const scrollTo = id => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };
  const navLinks = [
    { label: "About",    id: "about" },
    { label: "Experience", id: "work" },
    { label: "Projects", id: "projects" },
    { label: "Contact",  id: "contact" },
  ];
  const articles = ARTICLES_PAGES[articlePage];
  const divider  = dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)";

  return (
    <div style={{ ...theme, "--main": tones(dark)[0], "--lead": BRIGHT[0], background: "var(--bg)", color: "var(--text)", fontFamily: "'Open Sans',sans-serif", fontSize: 14, lineHeight: 1.6, overflowX: "clip", minHeight: "100vh" }}>
      <ReadingProgress dark={dark} />
      {/* Spotlight overlay */}
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:1, background:`radial-gradient(circle 380px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, ${dark ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.06)"} 100%)` }} />
      {terminalOpen && <Terminal onClose={() => setTerminalOpen(false)} dark={dark} onThemeToggle={v => setDark(v)} onDinoOpen={() => setDinoOpen(true)} onPatch={callPatch} />}
      {patch && <PatchBlast dark={dark} onDone={() => setPatch(false)} />}
      <FontLink />
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:var(--bg)}
        ::-webkit-scrollbar-thumb{background:var(--dark);border-radius:2px}
        body{overflow-x:hidden}
        .role-anim{transition:opacity 0.4s cubic-bezier(0.22,1,0.36,1),transform 0.4s cubic-bezier(0.22,1,0.36,1)}
        @keyframes fadeSlide{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
        @keyframes fadeSlideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes floatA{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.04) translateY(-18px)}}
        @keyframes floatB{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(0.96) translateY(14px)}}
        @keyframes spinSlow{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
        @keyframes scorePopIn{0%{transform:scale(0.6) translateY(4px);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:1}}
        @keyframes dinoJumpParticle{0%{transform:translateY(0) scale(1);opacity:0.8}100%{transform:translateY(-28px) scale(0);opacity:0}}
        .nav-score-pop{animation:scorePopIn 0.35s cubic-bezier(0.22,1,0.36,1) both}
        @keyframes rippleOut{0%{transform:translate(-50%,-50%) scale(0);opacity:1}100%{transform:translate(-50%,-50%) scale(40);opacity:0}}
        .section-hr{border:none;border-top:1px solid rgba(128,128,128,0.08)}
        @keyframes meshFloat{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(20px,-20px) scale(1.05)}}
        @media(max-width:768px){
          .nav-links-desktop{display:none!important}
          .hamburger-btn{display:flex!important}
          .hero-pad,.about-pad,.work-pad,.projects-pad,.articles-pad,.footer-pad{padding-left:20px!important;padding-right:20px!important}
          .about-pad,.work-pad,.projects-pad,.footer-pad{padding-top:64px!important}
          .about-pad,.work-pad,.projects-pad{padding-bottom:64px!important}
          .about-grid{grid-template-columns:1fr!important}
          .project-item-grid{grid-template-columns:1fr!important;direction:ltr!important}
          .art-cards-grid{grid-template-columns:1fr!important}
          .footer-grid{grid-template-columns:1fr!important}
          .footer-avail-grid{grid-template-columns:1fr 1fr!important}
          .hero-title-size{font-size:clamp(40px,12vw,96px)!important}
          .contact-name-size{font-size:clamp(28px,8vw,60px)!important}
          .work-heading{font-size:clamp(36px,10vw,80px)!important}
          .contact-form-grid{grid-template-columns:1fr!important}
          .skills-grid-resp{grid-template-columns:1fr!important}
          .about-prof-grid{grid-template-columns:1fr!important}
          .work-row-grid{grid-template-columns:80px 1fr auto!important}
          .work-expanded-pad{padding-left:80px!important}
          .terminal-ban{font-size:7px!important;letter-spacing:-0.5px!important}
        }
      `}</style>

      {(intro === "play" || intro === "reveal") && <Intro dark={dark} onReveal={() => setIntro("reveal")} onDone={() => setIntro("done")} />}

      {/* ── NAV ── */}
      <nav className="site-nav" style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px var(--gutter)", background: "var(--bg)", borderBottom: divider }}>
        <h1 style={{ margin: 0, fontFamily: "'Fira Code',monospace", fontWeight: 600, fontSize: 15, color: "var(--white)", lineHeight: 1.3 }}>
          Raghul Prasanth S P{" "}
          <span style={{ display: "block", fontWeight: 300, color: "var(--mid)", fontSize: 11 }}>Integration Engineer · Full-Stack Developer</span>
        </h1>
        <ul className="nav-links-desktop" style={{ display: "flex", gap: 36, listStyle: "none" }}>
          {navLinks.map(l => (
            <li key={l.id} style={{ position: "relative" }}>
              <Magnetic strength={0.4}><button onClick={() => scrollTo(l.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: activeSection === l.id ? "var(--white)" : "var(--mid)", fontFamily: "'Open Sans',sans-serif", transition: "color 0.2s", padding: "4px 0" }}>{l.label}</button></Magnetic>
              <span style={{ position: "absolute", bottom: -2, left: 0, right: 0, height: 1.5, borderRadius: 1, background: "var(--white)", transform: activeSection === l.id ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left", transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)" }} />
            </li>
          ))}
        </ul>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <a className="nav-resume" href={RESUME_LINK} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: dark ? "1px solid rgba(255,255,255,0.15)" : "1px solid rgba(0,0,0,0.15)", borderRadius: 50, padding: "7px 14px", fontSize: 12, color: "var(--mid)", textDecoration: "none", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.color = "var(--white)"; e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "var(--mid)"; e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)"; }}>
            <DownloadIcon /> Resume
          </a>
          <button onClick={() => setDark(d => !d)} style={{ background: "transparent", border: dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.12)", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--mid)", cursor: "pointer" }}>
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button onClick={() => setMenuOpen(o => !o)} className="hamburger-btn" aria-label={menuOpen ? "Close the menu" : "Open the menu"} aria-expanded={menuOpen} style={{ display: "none", background: "none", border: "none", cursor: "pointer", color: "var(--white)", padding: 4 }}>
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ position: "fixed", top: 64, left: 0, right: 0, zIndex: 99, background: "var(--bg)", borderBottom: divider, padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}>
          {navLinks.map(l => <button key={l.id} onClick={() => scrollTo(l.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, color: "var(--white)", fontFamily: "'Open Sans',sans-serif", textAlign: "left", padding: "6px 0" }}>{l.label}</button>)}
          <a href={RESUME_LINK} target="_blank" rel="noreferrer" style={{ fontSize: 14, color: "var(--mid)", textDecoration: "none", padding: "6px 0", display: "flex", alignItems: "center", gap: 6 }}><DownloadIcon /> Download Resume</a>
        </div>
      )}

      {/* ── HERO ── */}
      <section id="hero" ref={heroRef} style={{ position: "relative", overflow: "clip" }} className={`hero hero-pad${intro === "play" ? " waiting" : ""}${intro === "off" ? "" : " after-intro"}`}>
        <GradientMesh dark={dark} />
        <div style={{ fontFamily: "'Fira Code',monospace", fontSize: 12, color: "var(--mid)", marginBottom: 8, letterSpacing: "0.05em", opacity: 0, animation: "fadeSlideUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.1s forwards", zIndex:2, position:"relative" }}>... /Main ...</div>
        <div className="hero-grid">
        <HeroTitle dark={dark} roleIdx={roleIdx} roleVisible={roleVisible} />
        <div className="hero-left">

        {/* Projects button — fixed position below title, never shifts */}
        <div style={{ opacity: 0, animation: "fadeSlideUp 0.7s cubic-bezier(0.22,1,0.36,1) 0.4s forwards" }}>
          <button
            onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--white)", color: "var(--bg)", border: "none", borderRadius: 50, padding: "12px 24px", fontFamily: "'Open Sans',sans-serif", fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", transition: "transform 0.2s, box-shadow 0.2s", backgroundImage: "linear-gradient(120deg, transparent 0%, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%, transparent 100%)", backgroundSize: "200% auto", animation: "shimmer 3s linear infinite" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.2)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "none"; }}>
            Projects <span style={{ width: 28, height: 28, background: "var(--bg)", color: "var(--white)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>→</span>
          </button>
        </div>

        <p style={{ fontSize: 13, color: "var(--mid)", lineHeight: 1.8, opacity: 0, animation: "fadeSlideUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.45s forwards" }}>
          I write{" "}
          <em style={{ fontStyle: "italic", color: "var(--light)" }}>code that lasts</em>{" "}
          and build{" "}
          <em style={{ fontStyle: "italic", color: "var(--light)" }}>interfaces people remember</em>.{" "}
          Good code shouldn't sacrifice great design. I craft full-stack products as{" "}
          <em style={{ fontStyle: "italic", color: "var(--light)" }}>thoughtful under the hood</em>{" "}
          as they are on the surface.
        </p>

        <div className="hero-social" style={{ display: "flex", gap: 10, flexWrap: "wrap", opacity: 0, animation: "fadeSlideUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.55s forwards" }}>
          {[
            { icon: <GithubIcon />,    label: "Github",    href: "https://github.com/Raghul-18" },
            { icon: <LinkedInIcon />,  label: "LinkedIn",  href: "https://www.linkedin.com/in/raghul-prasanth/" },
            { icon: <InstagramIcon />, label: "Instagram", href: "https://www.instagram.com/rag.hul._/" },
            { icon: <EmailIcon />,     label: "E-mail",    href: "mailto:raghul.18sp@gmail.com" },
          ].map(s => (
            <a key={s.label} href={s.href} target={s.label !== "E-mail" ? "_blank" : undefined} rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 7, borderRadius: 50, padding: "9px 16px", fontSize: 12, color: "var(--light)", textDecoration: "none", transition: "background 0.2s" }}
            >{s.icon}{s.label}</a>
          ))}
        </div>

        {/* Stats row */}
        <div className="hero-stats" style={{ opacity:0, animation:"fadeSlideUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.65s forwards" }}>
          {[
            { label:"Years of experience", value:2, suffix:"+" },
            { label:"Companies", value:WORK.length, suffix:"" },
            { label:"Technologies", value:15, suffix:"+" },
          ].map(s => (
            <div key={s.label} style={{ display:"flex", flexDirection:"column", gap:2 }}>
              <span style={{ fontFamily:"'Fira Code',monospace", fontSize:28, fontWeight:700, color:"var(--white)", lineHeight:1 }}>
                <CountUp target={s.value} suffix={s.suffix} />
              </span>
              <span style={{ fontSize:11, color:"var(--mid)" }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Hero carousel */}
        <div id="articles" style={{ scrollMarginTop: 90 }}><HeroCarousel dark={dark} /></div>
        </div>
        <SnakeField dark={dark} held={intro === "play"} />
        </div>
      </section>

      <hr style={{ border: "none", borderTop: divider }} />

      {/* ── ABOUT ── */}
      <section id="about" style={{ padding: "80px var(--gutter)" }} className="about-pad">
        <SectionHeader title="About" />
        <div className="about">
          <div className="about-text">
            <p className="about-lead">I like the messy middle: getting systems that were never meant to talk to each other to work as one.</p>
            <p>I started out building web apps and APIs as an intern. Then came a year at Oracle, taking two products from an empty database to running software. Now I work on integrations full time, and spend my own time on how AI remembers and retrieves things.</p>
            <p>I care about code that is maintainable and interfaces that actually make sense to use.</p>
          </div>
          <ul className="does">
            {DOES.map(d => (
              <li key={d.title}>
                <button onClick={() => { if (d.role) setRole(d.role); if (d.area) setActiveTag(d.area); scrollTo(d.role ? "work" : "projects"); }}>
                  <b>{d.title}</b><span>{d.text}</span><em>{d.link} <i>→</i></em>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {/* names with a number open the projects that use them */}
        <dl className="stack">
          {STACK.map(g => (
            <div key={g.title}>
              <dt>{g.title}</dt>
              <dd>{g.items.map(name => {
                const used = PROJECTS.filter(p => p.tags.includes(name)).length;
                return used ? <button key={name} title={`Show the projects using ${name}`} onClick={() => { setActiveTag(name); scrollTo("projects"); }}>{name}<sup>{used}</sup></button> : <span key={name}>{name}</span>;
              })}</dd>
            </div>
          ))}
        </dl>
      </section>

      <hr style={{ border: "none", borderTop: divider }} />

      {/* ── WORK ── */}
      <section id="work" style={{ padding: "80px var(--gutter)" }} className="work-pad">
        <FadeIn>
          <SectionHeader title="Experience" />
          {phone ? <RoleCards work={WORK} role={role} onRole={setRole} /> : (
          <div className="roles" style={{ "--count": WORK.length }}>
            {WORK.map((w, wi) => {
              const on = role === w.id;
              return (
                <Fragment key={w.id}>
                  <button className={`role${on ? " on" : ""}${wi === 0 ? " now" : ""}`} style={{ "--row": wi + 1, "--tint": w.tint }} aria-expanded={on} aria-controls={`role-${w.id}`} onClick={() => setRole(w.id)}>
                    <small>{w.date}{w.dur && ` – ${w.dur}`}</small>
                    <b>{w.short || w.company}</b>
                    <span>{w.role}</span>
                  </button>
                  <article id={`role-${w.id}`} className={`role-panel${on ? " on" : ""}`} style={{ "--tint": w.tint }} inert={!on}>
                    <div className="role-lead">
                      <h3>{w.company}</h3>
                      {(w.type || w.location) && <small>{[w.type, w.location].filter(Boolean).join(" · ")}</small>}
                      <p className="role-about">{w.about}</p>
                      <RoleShow work={w} on={on} />
                    </div>
                    <RolePoints work={w} />
                  </article>
                </Fragment>
              );
            })}
          </div>
          )}
        </FadeIn>
      </section>

      <hr style={{ border: "none", borderTop: divider }} />

      {/* ── PROJECTS ── */}
      <section id="projects" style={{ padding: "80px var(--gutter)" }} className="projects-pad">
        <SectionHeader title="Projects">
        <div className="filters">
          <button onClick={() => setActiveTag(null)} style={{ background: activeTag === null ? "var(--white)" : "transparent", color: activeTag === null ? "var(--bg)" : "var(--mid)", border: dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.12)", borderRadius:50, padding:"5px 14px", fontFamily:"'Fira Code',monospace", fontSize:11, cursor:"pointer", transition:"all 0.2s" }}>All</button>
          {[...AREAS, ...(activeTag && !AREAS.includes(activeTag) ? [activeTag] : [])].map(tag => (
            <button key={tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)} style={{ background: activeTag === tag ? "var(--white)" : "transparent", color: activeTag === tag ? "var(--bg)" : "var(--mid)", border: dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.12)", borderRadius:50, padding:"5px 14px", fontFamily:"'Fira Code',monospace", fontSize:11, cursor:"pointer", transition:"all 0.2s" }}>{tag}{!AREAS.includes(tag) && " ×"}</button>
          ))}
        </div>
        </SectionHeader>
        <div className="project-stack swipe" ref={stackRef}>
          {PROJECTS.filter(p => !activeTag || p.areas.includes(activeTag) || p.tags.includes(activeTag)).map((p, pi, list) => (
            <div key={p.id} className="project-slot" style={{ "--n": pi, viewTransitionName: `project-${p.id}` }}>
              <FadeIn>
                <article className={`card project-card p-${p.scene}`} style={{ "--accent": `rgb(${p.color})`, "--tone": p.tone || tones(dark)[RGB.indexOf(p.color)], "--glow": p.color.join() }}>
                  <div className="project-text">
                    <div className="project-top">
                      <span className="project-no">{String(pi + 1).padStart(2, "0")}<i> / {String(list.length).padStart(2, "0")}</i></span>
                      {p.status.map(s => <StatusBadge key={s} type={s} />)}
                    </div>
                    <div className="project-copy">
                    <h3>{p.name}</h3>
                    <p className="project-hook">{p.hook}</p>
                    <dl><dt>Problem</dt><dd>{p.why}</dd><dt>Approach</dt><dd>{p.how}</dd></dl>
                    </div>
                    <div className="project-foot">
                    <div className="chips">
                      {p.tags.map(t => (
                        <button key={t} className={`chip${activeTag === t ? " on" : ""}`} aria-pressed={activeTag === t} onClick={() => setActiveTag(activeTag === t ? null : t)}>{t}</button>
                      ))}
                    </div>
                    {(p.siteLink || p.githubLink || p.articleLink) && (
                      <div className="project-links">
                        {p.siteLink && <a href={p.siteLink}>Open {p.name} <b>→</b></a>}
                        {p.githubLink && <a href={p.githubLink} target="_blank" rel="noreferrer"><GithubIcon /> View code <b>→</b></a>}
                        {p.articleLink && <a href={p.articleLink} target="_blank" rel="noreferrer">Read article <b>→</b></a>}
                      </div>
                    )}
                    </div>
                  </div>
                  <div className="project-scene">
                    <DotScene scene={p.scene} color={p.color} dark={dark && !p.paper} pitch={phone && p.scene === "lender" ? 8 : undefined} />
                    <span>{p.caption}</span>
                    {p.siteLink && <a className="scene-link" href={p.siteLink} tabIndex={-1} aria-hidden="true" />}
                  </div>
                </article>
              </FadeIn>
            </div>
          ))}
        </div>
        <div className="swipe-dots">
          {PROJECTS.filter(p => !activeTag || p.areas.includes(activeTag) || p.tags.includes(activeTag)).map((p, i) => (
            <button key={p.id} className={i === card ? "on" : ""} style={{ "--accent": p.tone || tones(dark)[RGB.indexOf(p.color)] }} aria-label={`Show ${p.name}`} aria-current={i === card} onClick={() => goCard(i)}><i /></button>
          ))}
        </div>
      </section>

      <hr style={{ border: "none", borderTop: divider }} />

      {/* ── ARTICLES ──
      <section id="articles" style={{ padding: "80px var(--gutter)" }} className="articles-pad">
        <SectionHeader title="Articles" />
        <div style={{ display: "grid", gridTemplateColumns: "36px 1fr", gap: "0 24px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {ARTICLES_PAGES.map((_, i) => (
              <button key={i} onClick={() => setArticlePage(i)} style={{ width: 28, height: 28, borderRadius: "50%", border: articlePage === i ? "none" : (dark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)"), background: articlePage === i ? "var(--white)" : "transparent", color: articlePage === i ? "var(--bg)" : "var(--mid)", fontFamily: "'Fira Code',monospace", fontSize: 10, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>{i + 1}</button>
            ))}
          </div>
          <div className="art-cards-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {articles.map((a, i) => (
              <FadeIn key={`${articlePage}-${i}`} delay={i * 60}>
                <div style={{ background: dark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)", border: dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)", borderRadius: 14, padding: 20, transition: "border-color 0.25s, transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s", height: "100%" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = dark ? "0 12px 32px rgba(0,0,0,0.35)" : "0 12px 32px rgba(0,0,0,0.07)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
                    <span style={{ fontSize: 24 }}>{a.emoji}</span>
                    <span style={{ fontSize:10, color:"var(--mid)", fontFamily:"'Fira Code',monospace", background: dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)", border: dark?"1px solid rgba(255,255,255,0.06)":"1px solid rgba(0,0,0,0.06)", borderRadius:50, padding:"2px 8px" }}>{Math.max(3, Math.ceil(a.desc.split(" ").length / 40 * 5))} min read</span>
                  </div>
                  <h4 style={{ fontFamily: "'Fira Code',monospace", fontSize: 13, fontWeight: 600, color: "var(--white)", marginBottom: 10, lineHeight: 1.5 }}>{a.title}</h4>
                  <p style={{ fontSize: 12, color: "var(--mid)", lineHeight: 1.7, marginBottom: 16 }}>{a.desc}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <a href={a.link || "#"} target={a.link ? "_blank" : undefined} rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "var(--white)", color: "var(--bg)", borderRadius: 50, padding: "7px 16px", fontSize: 12, fontWeight: 600, textDecoration: "none", transition: "opacity 0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                      onMouseLeave={e => e.currentTarget.style.opacity = "1"}>Read more</a>
                    <a href={a.link || "#"} target={a.link ? "_blank" : undefined} rel="noreferrer" style={{ width: 28, height: 28, borderRadius: "50%", border: dark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)", background: "transparent", color: "var(--white)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, textDecoration: "none" }}>→</a>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section> */}

      {/* ── FOOTER / CONTACT ── */}
      <footer id="contact" style={{ borderTop: divider, padding: "80px var(--gutter) 32px" }} className="footer-pad">
        <FadeIn>
          <div className="foot-top">
            <FooterQuote />
          </div>
        </FadeIn>
        <div className="foot-main">
          <FadeIn style={{ display: "grid" }}>
            <div className="foot-form"><ContactForm dark={dark} /></div>
          </FadeIn>
          <FadeIn delay={100} style={{ display: "grid", gap: 16, gridTemplateRows: "auto 1fr" }}>
            <TimezoneWidget />
            <button className="dino-card" onClick={() => setDinoOpen(true)}>
              <DinoMiniPreview dark={dark} />
              <span className="dino-foot"><span><b>Dino Run</b>Click to play</span><em>Play ↗</em></span>
            </button>
          </FadeIn>
        </div>
        <div className="foot-end">
          <div>
            <div className="contact-name-size foot-name">Raghul Prasanth</div>

          </div>
          <ul className="foot-links">
            {[["Github", "https://github.com/Raghul-18"], ["LinkedIn", "https://www.linkedin.com/in/raghul-prasanth/"], ["Instagram", "https://www.instagram.com/rag.hul._/"], ["E-mail", "mailto:raghul.18sp@gmail.com"], ["Resume", RESUME_LINK]].map(([label, href]) => (
              <li key={label}><a href={href} target={label === "E-mail" ? undefined : "_blank"} rel="noreferrer">{label} <i>↗</i></a></li>
            ))}
          </ul>
        </div>
        <div style={{ marginTop: 48, paddingTop: 24, borderTop: divider, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontSize: 12, color: "var(--mid)", fontFamily: "'Open Sans',sans-serif" }}>
            Made in React with ❤️
          </span>
          <span style={{ fontSize: 12, color: "var(--mid)", fontFamily: "'Open Sans',sans-serif" }}>
            © {new Date().getFullYear()}. All rights reserved.
          </span>
        </div>
      </footer>

      <PatchPerch dark={dark} away={patch || intro === "play"} onPoke={callPatch} />
      <Journey onTravel={scrollTo} onTerminal={() => setTerminalOpen(true)} onPoke={callPatch} />

      {/* ── DINO GAME MODAL ── */}
      {dinoOpen && <DinoModal onClose={() => setDinoOpen(false)} dark={dark} />}
    </div>
  );
}// INSERTION_POINT
