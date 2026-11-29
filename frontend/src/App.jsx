
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import CitizenDashboard from "./pages/citizenDashboard"; 
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  FileText,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
  BarChart3,
  Camera,
  ScanSearch,
  Route as RouteIcon,
} from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

const features = [
  {
    icon: ScanSearch,
    title: "AI Issue Detection",
    description:
      "Analyze civic infrastructure images using computer vision to identify potholes, garbage and damaged roads.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  {
    icon: MapPin,
    title: "Intelligent Mapping",
    description:
      "Visualize reported civic issues on an interactive map with location-based monitoring.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    icon: ShieldCheck,
    title: "Smart Prioritization",
    description:
      "Classify issues according to their severity and help administrators prioritize important complaints.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Activity,
    title: "Real-time Tracking",
    description:
      "Monitor complaint progress from initial submission to resolution through a unified dashboard.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description:
      "Understand issue distribution, resolution trends and civic infrastructure performance.",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    icon: BrainCircuit,
    title: "AI-Powered Insights",
    description:
      "Transform detected issues into useful information for smarter civic decision-making.",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
];

const technologies = [
  { name: "React", detail: "Frontend", icon: "⚛️" },
  { name: "Python", detail: "AI Backend", icon: "🐍" },
  { name: "FastAPI", detail: "REST APIs", icon: "⚡" },
  { name: "YOLO", detail: "Computer Vision", icon: "👁️" },
  { name: "Supabase", detail: "Database", icon: "🟢" },
  { name: "Leaflet", detail: "Mapping", icon: "🗺️" },
];

const reports = [
  {
    id: "CL-1024",
    issue: "Road Pothole",
    location: "Main Road",
    priority: "High",
    status: "In Progress",
    color: "text-orange-400",
  },
  {
    id: "CL-1025",
    issue: "Garbage Accumulation",
    location: "Sector 4",
    priority: "Medium",
    status: "Reported",
    color: "text-yellow-400",
  },
  {
    id: "CL-1026",
    issue: "Road Damage",
    location: "Central Avenue",
    priority: "High",
    status: "Resolved",
    color: "text-emerald-400",
  },
];

function Logo() {
  return (
    <a href="#home" className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
        <ScanSearch size={23} className="text-white" />
      </div>
      <div>
        <p className="text-lg font-bold tracking-tight text-white">
          CivicLens<span className="text-indigo-400"> AI</span>
        </p>
        <p className="text-[9px] font-medium uppercase tracking-[2px] text-slate-500">
          Smarter Cities
        </p>
      </div>
    </a>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  const links = [
    ["Home", "#home"],
    ["Features", "#features"],
    ["How it works", "#workflow"],
    ["Technology", "#technology"],
  ];

  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/[0.06] bg-[#080b14]/85 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="text-sm text-slate-400 transition hover:text-white"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#dashboard"
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Explore Dashboard
          </a>
          <a
            href="/login"
            className="flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            Get Started <ArrowUpRight size={16} />
          </a>
        </div>

        <button
          className="rounded-lg border border-white/10 p-2 text-white md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-[#0c1020] px-5 py-5 md:hidden">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="block border-b border-white/5 py-3 text-sm text-slate-300"
            >
              {label}
            </a>
          ))}
          <a
            href="/login"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-lg bg-indigo-500 px-4 py-3 text-center font-semibold text-white"
          >
            Get Started
          </a>
        </div>
      )}
    </header>
  );
}

function DashboardPreview() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Reports", "Analytics"];

  const stats = [
    { label: "Total Reports", value: "1,284", change: "+12.8%", icon: Activity },
    { label: "Issues Detected", value: "846", change: "+8.4%", icon: ScanSearch },
    { label: "Resolved Issues", value: "972", change: "+16.2%", icon: CheckCircle2 },
  ];

  return (
    <div
      id="dashboard"
      className="glass glow overflow-hidden rounded-2xl p-3 shadow-2xl shadow-indigo-950/40 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
          <span className="text-xs font-semibold text-slate-300">
            CivicLens Control Center
          </span>
        </div>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] text-emerald-400">
          ● System Preview
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg font-bold text-white">{active}</p>
          <p className="text-xs text-slate-500">
            Civic infrastructure monitoring
          </p>
        </div>
        <div
          className="flex gap-1 rounded-lg bg-white/[0.04] p-1"
          role="tablist"
          aria-label="Dashboard sections"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active === tab}
              onClick={() => setActive(tab)}
              className={`rounded-md px-3 py-2 text-[10px] transition ${
                active === tab
                  ? "bg-indigo-500 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {active === "Overview" && (
        <div className="mt-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{stat.label}</span>
                  <stat.icon size={17} className="text-indigo-400" />
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <span className="text-2xl font-bold text-white">{stat.value}</span>
                  <span className="text-[10px] text-emerald-400">
                    {stat.change}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
            <div className="rounded-xl border border-white/[0.07] bg-[#0c1220] p-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  City Issue Distribution
                </span>
                <MapPin size={15} className="text-indigo-400" />
              </div>

              <div className="relative flex min-h-[190px] items-center justify-center overflow-hidden rounded-lg border border-white/5 bg-[#101a2c]">
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(99,102,241,.2) 1px, transparent 1px),linear-gradient(90deg,rgba(99,102,241,.2) 1px,transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />
                <svg
                  viewBox="0 0 500 230"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <g fill="none" stroke="#34445f" strokeWidth="7">
                    <path d="M-10 65 L510 170" />
                    <path d="M110 -20 L230 250" />
                    <path d="M390 -20 L300 250" />
                    <path d="M-10 190 L510 35" />
                  </g>
                  <g fill="none" stroke="#65718a" strokeWidth="2">
                    <path d="M-10 65 L510 170" />
                    <path d="M110 -20 L230 250" />
                    <path d="M390 -20 L300 250" />
                    <path d="M-10 190 L510 35" />
                  </g>
                  <g>
                    <circle cx="120" cy="90" r="15" fill="#f97316" opacity=".2" />
                    <circle cx="120" cy="90" r="6" fill="#fb923c" />
                    <circle cx="300" cy="120" r="15" fill="#818cf8" opacity=".2" />
                    <circle cx="300" cy="120" r="6" fill="#818cf8" />
                    <circle cx="390" cy="65" r="15" fill="#34d399" opacity=".2" />
                    <circle cx="390" cy="65" r="6" fill="#34d399" />
                    <circle cx="220" cy="185" r="15" fill="#f97316" opacity=".2" />
                    <circle cx="220" cy="185" r="6" fill="#fb923c" />
                  </g>
                </svg>
                <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-[#080b14]/90 px-3 py-2">
                  <p className="text-[9px] text-slate-500">MAP VIEW</p>
                  <p className="text-xs font-semibold text-white">City Overview</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-4">
                {[
                  ["#fb923c", "High priority"],
                  ["#818cf8", "Medium priority"],
                  ["#34d399", "Resolved"],
                ].map(([color, label]) => (
                  <div key={label} className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: color }}
                    />
                    <span className="text-[10px] text-slate-400">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#0c1220] p-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  Recent Reports
                </span>
                <ArrowUpRight size={15} className="text-slate-500" />
              </div>

              <div className="space-y-4">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="border-b border-white/[0.06] pb-3 last:border-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-200">
                        {report.issue}
                      </p>
                      <span className={`text-[9px] font-semibold ${report.color}`}>
                        {report.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {report.location} · {report.id}
                    </p>
                    <p className="mt-2 text-[10px] text-indigo-300">
                      {report.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-[9px] text-slate-600">
            Illustrative dashboard preview · Sample data, not live civic reports
          </p>
        </div>
      )}

      {active === "Reports" && (
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#0c1220] p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">All Reports</h3>
              <p className="mt-1 text-[10px] text-slate-500">
                {reports.length} sample civic reports
              </p>
            </div>
            <FileText size={17} className="text-indigo-400" />
          </div>
          <div className="space-y-3">
            {reports.map((report) => (
              <article
                key={report.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-200">
                    {report.issue}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {report.location} · {report.id}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-[10px] font-semibold ${report.color}`}>
                    {report.priority}
                  </span>
                  <span className="rounded-full bg-indigo-400/10 px-2.5 py-1 text-[10px] text-indigo-300">
                    {report.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {active === "Analytics" && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            {
              label: "Reports by priority",
              values: [
                ["High", reports.filter((report) => report.priority === "High").length],
                ["Medium", reports.filter((report) => report.priority === "Medium").length],
              ],
            },
            {
              label: "Reports by status",
              values: [
                ["Reported", reports.filter((report) => report.status === "Reported").length],
                ["In Progress", reports.filter((report) => report.status === "In Progress").length],
                ["Resolved", reports.filter((report) => report.status === "Resolved").length],
              ],
            },
          ].map((group) => (
            <div
              key={group.label}
              className="rounded-xl border border-white/[0.07] bg-[#0c1220] p-4"
            >
              <h3 className="text-xs font-semibold text-white">{group.label}</h3>
              <div className="mt-4 space-y-3">
                {group.values.map(([label, count]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="text-slate-400">{label}</span>
                    <span className="font-semibold text-slate-200">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className="text-[9px] text-slate-600 sm:col-span-2">
            Analytics are calculated from the sample reports shown in this preview.
          </p>
        </div>
      )}
    </div>
  );
}

function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden px-5 pb-24 pt-40 lg:px-8 lg:pt-48"
    >
      <div className="hero-grid absolute inset-0 pointer-events-none" />
      <div className="pointer-events-none absolute left-1/2 top-28 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/[0.08] px-4 py-2 text-xs font-medium text-indigo-300">
            <Sparkles size={14} />
            The future of smarter civic infrastructure
            <ChevronRight size={14} />
          </div>

          <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Building Smarter Cities
            <br />
            with <span className="gradient-text">Artificial Intelligence.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
            Detect civic infrastructure issues, monitor urban problems and
            transform real-world images into actionable insights with
            intelligent computer vision.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-indigo-500/20 transition hover:-translate-y-1 hover:bg-indigo-400"
            >
              Explore the Platform <ArrowRight size={17} />
            </a>
            <a
              href="#workflow"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-7 py-4 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08]"
            >
              Discover How It Works
            </a>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-x-7 gap-y-3 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400" />
              AI-powered detection
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400" />
              Location intelligence
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400" />
              Smart issue tracking
            </span>
          </div>
        </div>

        <div className="float-animation mx-auto mt-20 max-w-5xl">
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[3px] text-indigo-400">
            Powerful Capabilities
          </p>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Everything needed for
            <span className="gradient-text"> smarter cities.</span>
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            A unified digital ecosystem that connects AI detection,
            infrastructure monitoring and intelligent civic management.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-indigo-500/[0.04]"
            >
              <div
                className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg} ${feature.color}`}
              >
                <feature.icon size={23} />
              </div>
              <p className="mb-3 text-xs text-slate-600">
                0{index + 1} / FEATURE
              </p>
              <h3 className="text-lg font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {feature.description}
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-indigo-400">
                Explore capability <ArrowUpRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Workflow() {
  const steps = [
    {
      number: "01",
      icon: Camera,
      title: "Capture an Issue",
      description: "Citizens upload an image of a civic infrastructure problem.",
    },
    {
      number: "02",
      icon: BrainCircuit,
      title: "AI Analysis",
      description: "Computer vision analyzes the image and identifies the issue.",
    },
    {
      number: "03",
      icon: MapPin,
      title: "Smart Classification",
      description: "The issue is categorized, prioritized and associated with a location.",
    },
    {
      number: "04",
      icon: RouteIcon,
      title: "Track Resolution",
      description: "Administrators manage complaints and citizens monitor progress.",
    },
  ];

  return (
    <section id="workflow" className="border-y border-white/[0.05] bg-[#0b101c] px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[3px] text-indigo-400">
            Simple Workflow
          </p>
          <h2 className="mt-5 text-3xl font-bold text-white sm:text-5xl">
            From image to <span className="gradient-text">action.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400">
            A straightforward workflow connects citizens, artificial
            intelligence and civic administrators.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.number} className="relative">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                <step.icon size={25} />
              </div>
              <p className="text-xs font-bold tracking-widest text-indigo-400">
                STEP {step.number}
              </p>
              <h3 className="mt-3 text-lg font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Technology() {
  return (
    <section id="technology" className="px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[3px] text-indigo-400">
            Built With Modern Technology
          </p>
          <h2 className="mt-5 text-3xl font-bold text-white sm:text-5xl">
            Powered by the <span className="gradient-text">right stack.</span>
          </h2>
          <p className="mt-5 text-sm text-slate-400">
            Modern technologies for intelligent, scalable digital solutions.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {technologies.map((tech) => (
            <div
              key={tech.name}
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-5 text-center transition hover:border-indigo-400/30 hover:bg-indigo-500/[0.05]"
            >
              <div className="text-3xl">{tech.icon}</div>
              <p className="mt-4 text-sm font-semibold text-white">
                {tech.name}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {tech.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="px-5 pb-24 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-indigo-950 via-[#11152b] to-[#0c1728] px-6 py-16 text-center sm:px-12">
        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-[100px]" />
        <div className="relative">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-300/20 bg-indigo-400/10 text-indigo-300">
            <Zap size={27} />
          </div>
          <h2 className="mx-auto mt-7 max-w-2xl text-3xl font-bold text-white sm:text-5xl">
            Let's build a smarter tomorrow.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400">
            Discover how artificial intelligence can transform the way civic
            infrastructure issues are identified, monitored and managed.
          </p>
          <a
            href="#home"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-indigo-950 transition hover:bg-indigo-100"
          >
            Explore CivicLens AI <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/[0.07] px-5 py-8 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
        <Logo />
        <p className="text-center text-xs text-slate-500">
          © {CURRENT_YEAR} CivicLens AI. Built for smarter cities.
        </p>
        <a
          href="#home"
          className="flex items-center gap-2 text-xs text-slate-400 transition hover:text-white"
        >
          Back to top <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  );
}

function HomePage() { 
  return (
    <div className="min-h-screen overflow-hidden bg-[#080b14]">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Workflow />
        <Technology />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />

  <Route
    path="/forgot-password"
    element={<ForgotPassword />}
  />

  <Route
    path="/reset-password"
    element={<ResetPassword />}
  />

  <Route
    path="/citizen-dashboard"
    element={
      <ProtectedRoute role="citizen">
        <CitizenDashboard />
      </ProtectedRoute>
    }
  />

  <Route
    path="/admin-dashboard"
    element={
      <ProtectedRoute role="admin">
        <AdminDashboard />
      </ProtectedRoute>
    }
  />
</Routes>
    </BrowserRouter>
  );
}

