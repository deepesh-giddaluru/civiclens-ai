import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, AlertTriangle, ArrowUpRight, CheckCircle2, Clock,
  ExternalLink, FileText, LayoutDashboard, LogOut, MapPin,
  RefreshCw, Search, ShieldCheck, Sparkles, TrendingUp
} from "lucide-react";
import { supabase } from "../lib/supabase";

const statusStyles = {
  Reported: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  "In Progress": "border-sky-400/20 bg-sky-400/10 text-sky-300",
  Resolved: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
};

const priorityStyles = {
  Low: "border-slate-500/20 bg-slate-500/10 text-slate-300",
  Medium: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  High: "border-rose-400/20 bg-rose-400/10 text-rose-300",
};

function MetricCard({ label, value, hint, icon: Icon, tone = "indigo" }) {
  const tones = {
    indigo: "bg-indigo-400/10 text-indigo-300 ring-indigo-400/15",
    amber: "bg-amber-400/10 text-amber-300 ring-amber-400/15",
    sky: "bg-sky-400/10 text-sky-300 ring-sky-400/15",
    emerald: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/15",
  };
  return (
    <article className="surface interactive-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{hint}</p>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-xl ring-1 ${tones[tone]}`}>
          <Icon size={19}/>
        </span>
      </div>
    </article>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => { fetchReports(); }, []);

  async function fetchReports() {
    setLoading(true);
    setError("");
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const reportsWithImages = await Promise.all((data || []).map(async (report) => {
        if (!report.image_path) return { ...report, image_url: null };
        const { data: imageData, error: imageError } = await supabase.storage
          .from("civic-reports")
          .createSignedUrl(report.image_path, 3600);
        if (imageError) console.error("Image URL error:", imageError.message);
        return { ...report, image_url: imageData?.signedUrl || null };
      }));
      setReports(reportsWithImages);
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }

  async function updateReport(id, field, value) {
    setUpdatingId(id);
    setError("");
    const { error } = await supabase.from("reports").update({ [field]: value }).eq("id", id);
    if (error) {
      setError("Update failed: " + error.message);
    } else {
      setReports((current) => current.map((report) =>
        report.id === id ? { ...report, [field]: value } : report
      ));
    }
    setUpdatingId(null);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const reported = reports.filter((r) => r.status === "Reported").length;
  const inProgress = reports.filter((r) => r.status === "In Progress").length;
  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const highPriority = reports.filter((r) => r.priority === "High").length;

  const filteredReports = useMemo(() => {
    const term = search.trim().toLowerCase();
    return reports.filter((report) => {
      const matchesStatus = statusFilter === "All" || report.status === statusFilter;
      const matchesSearch = !term || [
        report.issue_type, report.location_text, report.description, report.id
      ].some((value) => String(value || "").toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [reports, search, statusFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080b14] p-6 text-white">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-14 w-full rounded-2xl bg-white/[0.04]"/>
          <div className="h-28 w-1/2 rounded-2xl bg-white/[0.04]"/>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1,2,3,4].map((n) => <div key={n} className="h-36 rounded-2xl bg-white/[0.04]"/>)}
          </div>
          <div className="h-80 rounded-2xl bg-white/[0.04]"/>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080b14] text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-white/[0.07] bg-[#0a0f1c] px-5 py-6 lg:flex">
        <a href="/" className="mb-10 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/40"><ShieldCheck size={21}/></span>
          <span><span className="block text-[15px] font-bold tracking-tight">CivicLens <b className="text-indigo-400">AI</b></span><span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">Civic intelligence</span></span>
        </a>
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">Workspace</p>
        <div className="rounded-xl border border-indigo-400/15 bg-indigo-400/10 px-3 py-3 text-sm font-semibold text-indigo-200"><LayoutDashboard className="mr-3 inline" size={17}/> Overview</div>
        <div className="mt-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><span className="h-2 w-2 rounded-full bg-emerald-400"/> System operational</div>
          <p className="text-[11px] leading-relaxed text-slate-500">Review incoming reports and keep community issues moving toward resolution.</p>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#080b14]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500"><ShieldCheck size={19}/></span>
              <span className="font-bold">CivicLens <b className="text-indigo-400">AI</b></span>
            </div>
            <div className="hidden lg:block">
              <p className="text-xs text-slate-500">Workspace / Overview</p>
              <p className="text-sm font-semibold text-slate-200">Administrator console</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2 text-[11px] font-medium text-emerald-300 sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> Live workspace</span>
              <button onClick={fetchReports} className="btn-secondary p-2.5" title="Refresh reports" aria-label="Refresh reports"><RefreshCw size={16}/></button>
              <button onClick={handleLogout} className="btn-secondary text-xs"><LogOut size={15}/> <span className="hidden sm:inline">Sign out</span></button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
          <section className="animate-enter mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/15 bg-indigo-400/[0.07] px-3 py-1.5 text-[11px] font-semibold text-indigo-200"><Sparkles size={13}/> CIVIC OPERATIONS</div>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Issue management<span className="text-indigo-400">.</span></h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">A clear view of community reports, current workload and resolution progress.</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500"><Activity size={15} className="text-emerald-400"/> Synced with Supabase</div>
          </section>

          {error && <div role="alert" className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</div>}

          <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total reports" value={reports.length} hint="All submitted issues" icon={FileText}/>
            <MetricCard label="Awaiting review" value={reported} hint="New reports received" icon={AlertTriangle} tone="amber"/>
            <MetricCard label="In progress" value={inProgress} hint="Currently being addressed" icon={Clock} tone="sky"/>
            <MetricCard label="Resolved" value={resolved} hint="Issues marked complete" icon={CheckCircle2} tone="emerald"/>
          </section>

          <section className="mb-8 grid gap-4 xl:grid-cols-[1.45fr_1fr]">
            <div className="surface rounded-2xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div><h2 className="font-semibold text-white">Resolution overview</h2><p className="mt-1 text-xs text-slate-500">Current distribution across report statuses</p></div>
                <span className="rounded-xl bg-indigo-400/10 p-2.5 text-indigo-300"><TrendingUp size={18}/></span>
              </div>
              <div className="space-y-4">
                {[
                  ["Reported", reported, "bg-amber-400"],
                  ["In Progress", inProgress, "bg-sky-400"],
                  ["Resolved", resolved, "bg-emerald-400"]
                ].map(([label, value, color]) => (
                  <div key={label}>
                    <div className="mb-2 flex items-center justify-between text-xs"><span className="text-slate-300">{label}</span><span className="font-semibold tabular-nums text-white">{value} <span className="font-normal text-slate-500">/ {reports.length}</span></span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]"><div className={`h-full rounded-full ${color} transition-all duration-700`} style={{width: reports.length ? `${value/reports.length*100}%` : "0%"}}/></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="surface rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><h2 className="font-semibold text-white">Priority watch</h2><p className="mt-1 text-xs text-slate-500">Reports marked high priority</p></div><span className="rounded-xl bg-rose-400/10 p-2.5 text-rose-300"><AlertTriangle size={18}/></span></div>
              <p className="mt-6 text-4xl font-semibold tracking-tight text-white">{highPriority}<span className="ml-2 text-sm font-medium text-slate-500">high priority</span></p>
              <p className="mt-3 text-xs leading-5 text-slate-500">Review these reports carefully. AI suggestions support triage; administrators remain responsible for decisions.</p>
            </div>
          </section>

          <section className="surface rounded-2xl p-5 sm:p-6">
            <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div><h2 className="text-lg font-semibold text-white">Citizen reports</h2><p className="mt-1 text-xs text-slate-500">{filteredReports.length} of {reports.length} reports shown</p></div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="relative block"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/><input className="field min-w-0 pl-9 text-sm sm:w-64" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search issues, location..."/></label>
                <select className="field text-sm sm:w-40" value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)} aria-label="Filter report status"><option>All</option><option>Reported</option><option>In Progress</option><option>Resolved</option></select>
              </div>
            </div>

            {filteredReports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 px-6 py-14 text-center"><FileText className="mx-auto mb-3 text-slate-600" size={28}/><p className="text-sm font-medium text-slate-300">No matching reports</p><p className="mt-1 text-xs text-slate-500">Try another search or status filter.</p></div>
            ) : (
              <div className="grid gap-4 2xl:grid-cols-2">
                {filteredReports.map((report) => (
                  <article key={report.id} className="interactive-card rounded-2xl border border-white/[0.08] bg-[#0b1120] p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Report #{String(report.id).slice(0,8)}</span><span className={`status-pill ${priorityStyles[report.priority] || priorityStyles.Medium}`}>{report.priority || "Medium"} priority</span></div>
                        <h3 className="text-base font-semibold text-white">{report.issue_type || "Civic issue"}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400"><MapPin size={13}/>{report.location_text || "Location not provided"}</p>
                      </div>
                      <span className={`status-pill ${statusStyles[report.status] || statusStyles.Reported}`}>{report.status || "Reported"}</span>
                    </div>
                    <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-300">{report.description}</p>
                    {report.image_url && <a href={report.image_url} target="_blank" rel="noreferrer" className="mt-4 block overflow-hidden rounded-xl border border-white/10"><img src={report.image_url} alt="Citizen-submitted civic issue" className="max-h-56 w-full object-cover transition duration-500 hover:scale-[1.02]"/></a>}
                    {report.latitude != null && report.longitude != null && <a href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-indigo-300 transition hover:text-indigo-200"><MapPin size={13}/> View coordinates on Google Maps <ExternalLink size={12}/></a>}
                    {report.ai_analysis && <div className="mt-4 rounded-xl border border-indigo-400/15 bg-indigo-400/[0.055] p-3.5"><div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-200"><Sparkles size={14}/> AI assessment</div><p className="whitespace-pre-line text-xs leading-5 text-slate-300">{typeof report.ai_analysis === "string" ? report.ai_analysis : JSON.stringify(report.ai_analysis, null, 2)}</p></div>}
                    <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-white/[0.07] pt-4">
                      <p className="text-[10px] text-slate-500">{report.created_at ? new Date(report.created_at).toLocaleString() : "Date unavailable"}</p>
                      <div className="flex flex-wrap gap-2">
                        <label className="text-[10px] text-slate-500">Priority<select value={report.priority || "Medium"} disabled={updatingId===report.id} onChange={(e)=>updateReport(report.id,"priority",e.target.value)} className="field mt-1 min-w-[112px] py-2 text-xs"><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option></select></label>
                        <label className="text-[10px] text-slate-500">Status<select value={report.status || "Reported"} disabled={updatingId===report.id} onChange={(e)=>updateReport(report.id,"status",e.target.value)} className="field mt-1 min-w-[132px] py-2 text-xs"><option value="Reported">Reported</option><option value="In Progress">In Progress</option><option value="Resolved">Resolved</option></select></label>
                      </div>
                    </div>
                    {updatingId===report.id && <p className="mt-2 text-right text-[11px] text-indigo-300">Saving update...</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
          <footer className="py-6 text-center text-[11px] text-slate-600">CivicLens AI · Civic operations workspace</footer>
        </main>
      </div>
    </div>
  );
}
