
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import CitizenDashboard from "./pages/CitizenDashboard";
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
    title: "AI-Assisted Assessment",
    description:
      "Assess a citizen's written complaint and return an AI-assisted issue summary, priority suggestion and practical next steps.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  {
    icon: MapPin,
    title: "GPS Location Capture",
    description:
      "Capture GPS coordinates and open a reported issue's location in Google Maps for review.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    icon: ShieldCheck,
    title: "Smart Prioritization",
    description:
      "Give administrators a suggested priority while keeping final review and status decisions in human hands.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Activity,
    title: "Real-time Tracking",
    description:
      "Let citizens follow report status as administrators review, update and resolve submitted issues.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    icon: BarChart3,
    title: "Operations Overview",
    description:
      "Review report totals and status counts in a focused operations dashboard.",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    icon: BrainCircuit,
    title: "AI-Assisted Insights",
    description:
      "Summarize complaint context and recommended follow-up actions to support informed civic review.",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
];

const technologies = [
  { name: "React", detail: "Frontend", icon: "⚛️" },
  { name: "Vite", detail: "Build tooling", icon: "⚡" },
  { name: "Node.js", detail: "Runtime", icon: "🟢" },
  { name: "Express", detail: "Backend API", icon: "🚀" },
  { name: "Supabase", detail: "Auth & database", icon: "🟩" },
  { name: "OpenAI API", detail: "AI analysis", icon: "✳️" },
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
  const links = [["Home","#home"],["Features","#features"],["How it works","#workflow"],["Technology","#technology"]];
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/[0.07] bg-[#080b14]/80 backdrop-blur-2xl">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => <a key={label} href={href} className="text-[13px] font-medium text-slate-400 transition-colors hover:text-white">{label}</a>)}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <a href="#dashboard" className="rounded-xl px-4 py-2.5 text-[13px] font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white">Explore platform</a>
          <a href="/login" className="btn-primary text-[13px]">Open CivicLens <ArrowUpRight size={15}/></a>
        </div>
        <button className="btn-secondary p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <X size={19}/> : <Menu size={19}/>}</button>
      </nav>
      {open && <div className="border-t border-white/[0.08] bg-[#0b1020] px-5 py-4 md:hidden animate-enter">
        {links.map(([label,href]) => <a key={label} href={href} onClick={()=>setOpen(false)} className="block border-b border-white/[0.06] py-3 text-sm text-slate-300">{label}</a>)}
        <a href="/login" onClick={()=>setOpen(false)} className="btn-primary mt-4 w-full">Get started <ArrowRight size={16}/></a>
      </div>}
    </header>
  );
}

function DashboardPreview() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Reports", "Analytics"];

  const stats = [
    { label: "Total Reports", value: "1,284", change: "+12.8%", icon: Activity },
    { label: "AI-Assisted Reviews", value: "846", change: "Illustrative", icon: ScanSearch },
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
                  Location-aware reporting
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
                  <p className="text-xs font-semibold text-white">Location preview</p>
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
      className="relative isolate overflow-hidden px-5 pb-16 pt-32 sm:pt-36 lg:px-8 lg:pb-24 lg:pt-40"
    >
      <div className="hero-grid pointer-events-none absolute inset-0 -z-20" />
      <div className="pointer-events-none absolute -left-40 top-24 -z-10 h-[420px] w-[420px] rounded-full bg-indigo-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 top-44 -z-10 h-[460px] w-[460px] rounded-full bg-cyan-500/[0.08] blur-[150px]" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 xl:grid-cols-[0.86fr_1.14fr] xl:gap-10">
        <div className="animate-enter max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/[0.08] px-3.5 py-2 text-[11px] font-semibold text-indigo-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" />
            CIVIC REPORTING, REIMAGINED
            <ChevronRight size={13} />
          </div>

          <h1 className="max-w-[760px] text-[2.7rem] font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.25rem]">
            Give every civic issue
            <span className="mt-1 block gradient-text">a path to resolution.</span>
          </h1>

          <p className="mt-7 max-w-xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
            A shared workspace for citizens and civic teams. Submit a local issue with its location and photo, get AI-assisted assessment, and follow progress through resolution.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="/login"
              className="btn-primary min-h-12 px-6 text-sm"
            >
              Report an issue <ArrowRight size={17} />
            </a>
            <a
              href="#workflow"
              className="btn-secondary min-h-12 px-6 text-sm"
            >
              See how it works <ChevronRight size={16} />
            </a>
          </div>

          <div className="mt-9 grid max-w-xl gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            {[
              { icon: Camera, title: "Add evidence", detail: "Photo and description" },
              { icon: MapPin, title: "Pin the place", detail: "GPS coordinates" },
              { icon: Activity, title: "Follow progress", detail: "Status updates" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2.5">
                <span className="mt-0.5 rounded-lg bg-white/[0.05] p-2 text-indigo-300">
                  <item.icon size={15} />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-slate-200">{item.title}</span>
                  <span className="mt-1 block text-[10px] text-slate-500">{item.detail}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative animate-enter xl:pl-2" style={{ animationDelay: "120ms" }}>
          <div className="pointer-events-none absolute -inset-8 -z-10 rounded-[36px] bg-gradient-to-br from-indigo-500/15 via-transparent to-cyan-400/10 blur-2xl" />
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Inside CivicLens</p>
              <p className="mt-1 text-xs font-semibold text-slate-300">Civic operations overview</p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[10px] text-slate-400">
              Product preview
            </span>
          </div>
          <div className="rounded-[22px] border border-white/[0.12] bg-[#0d1424]/80 p-1.5 shadow-[0_30px_100px_rgba(0,0,0,.5)] sm:p-2">
            <DashboardPreview />
          </div>
          <div className="pointer-events-none absolute -bottom-5 -left-3 hidden rounded-xl border border-emerald-400/20 bg-[#0c1720]/95 px-4 py-3 shadow-xl shadow-black/30 sm:block">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 size={14} /> Track every update
            </div>
            <p className="mt-1 text-[10px] text-slate-500">From report to resolution</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-7xl border-y border-white/[0.07] py-5">
        <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-xs font-semibold text-slate-400">One connected civic workflow</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] font-medium uppercase tracking-[.12em] text-slate-500 sm:justify-end">
            <span>01 <b className="ml-1.5 text-slate-300">Report</b></span>
            <ArrowRight size={12} className="text-indigo-400"/>
            <span>02 <b className="ml-1.5 text-slate-300">Assess</b></span>
            <ArrowRight size={12} className="text-indigo-400"/>
            <span>03 <b className="ml-1.5 text-slate-300">Resolve</b></span>
          </div>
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
            A focused toolkit for reporting civic issues, assessing submissions
            and keeping citizens and administrators aligned.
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
      description: "Citizens describe the issue, add a location and optionally attach a photo.",
    },
    {
      number: "02",
      icon: BrainCircuit,
      title: "AI Analysis",
      description: "The report details are assessed by the configured AI service, with a fallback when it is unavailable.",
    },
    {
      number: "03",
      icon: MapPin,
      title: "Smart Classification",
      description: "The submitted report is stored with its location and a suggested priority for administrator review.",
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
            From report to <span className="gradient-text">resolution.</span>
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
            See how a shared reporting workflow can help citizens and administrators document, review and track local infrastructure issues.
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

