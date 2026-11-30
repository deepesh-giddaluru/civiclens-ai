
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LogOut,
  PlusCircle,
  FileText,
  MapPin,
  Camera,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function CitizenDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [gpsLocation, setGpsLocation] = useState({
  latitude: null,
  longitude: null,
});

const [gettingLocation, setGettingLocation] = useState(false);

  const [form, setForm] = useState({
    issue_type: "Road Damage",
    description: "",
    location_text: "",
    image: null,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    console.log("LOAD DASHBOARD STARTED");
    setLoading(true);

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      navigate("/login");
      return;
    }

    setUser(user);

    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
      console.log("REPORT AI DATA:", data?.map(report => ({
  id: report.id,
  ai_analysis: report.ai_analysis
})));

    if (error) {
      setError("Unable to load your reports: " + error.message);
    } else {
  const reportsWithImages = await Promise.all(
    (data || []).map(async (report) => {
      if (!report.image_path) {
        return { ...report, image_url: null };
      }

      const { data: imageData, error: imageError } =
        await supabase.storage
          .from("civic-reports")
          .createSignedUrl(report.image_path, 3600);

      if (imageError) {
        console.error("Image URL error:", imageError.message);
      }

      return {
        ...report,
        image_url: imageData?.signedUrl || null,
      };
    })
  );

  setReports(reportsWithImages);
}

    setLoading(false);
  }

  function getCurrentLocation() {
    console.log("GPS BUTTON CLICKED");
  if (!navigator.geolocation) {
    setError("Geolocation is not supported by this browser.");
    return;
  }

  setGettingLocation(true);
  setError("");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setGpsLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      console.log(
        "GPS SUCCESS:",
        position.coords.latitude,
        position.coords.longitude
);

      setGettingLocation(false);
      setMessage("Current GPS location captured successfully!");
    },
    (err) => {
      console.error("GPS ERROR:", err.code, err.message);
      setGettingLocation(false);
      setError("Unable to get location. Please allow location access.");
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    }
  );
}

  async function handleSubmit(e) { 
    e.preventDefault();

    console.warn("GPS TEST:", gpsLocation);
    console.warn("LATITUDE:", gpsLocation.latitude);
    console.warn("LONGITUDE:", gpsLocation.longitude);

    setMessage("");
    setError("");

    if (!form.description.trim() || !form.location_text.trim()) {
      setError("Please enter the description and location.");
      return;
    }

    setSubmitting(true);

    try {
      let imagePath = null;

      if (form.image) {
        const extension = form.image.name.split(".").pop();
        const filePath =
          `${user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("civic-reports")
          .upload(filePath, form.image, {
            upsert: false,
            contentType: form.image.type,
          });

        if (uploadError) throw uploadError;

        imagePath = filePath;
      }

      console.log("GPS coordinates before saving:", gpsLocation);
console.log(
  "Latitude:",
  gpsLocation.latitude,
  "Longitude:",
  gpsLocation.longitude
);

let aiPriority = "Medium";
let aiAnalysis = "";

try {
  const aiResponse = await fetch("https://civiclens-ai-backend-ejws.onrender.com/api/ai/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      issue_type: form.issue_type,
      description: form.description.trim(),
      location: form.location_text.trim(),
    }),
  });

  const aiData = await aiResponse.json();

  if (!aiResponse.ok) {
    throw new Error(aiData.error || "AI analysis failed");
  }

  aiAnalysis = aiData.analysis || "";

  const priorityMatch = aiAnalysis.match(/\b(High|Medium|Low)\b/i);

  if (priorityMatch) {
    aiPriority =
      priorityMatch[0].charAt(0).toUpperCase() +
      priorityMatch[0].slice(1).toLowerCase();
  }
} catch (aiError) {
  console.error("AI analysis error:", aiError);
}

const { error: insertError } = await supabase
  .from("reports")
  .insert({
    user_id: user.id,
    issue_type: form.issue_type,
    description: form.description.trim(),
    location_text: form.location_text.trim(),
    latitude: gpsLocation.latitude,
    longitude: gpsLocation.longitude,
    image_path: imagePath,
    priority: aiPriority,
    status: "Reported",
    ai_analysis: aiAnalysis,
  });

      if (insertError) throw insertError;

      setMessage(
  `Report submitted successfully! AI suggested ${aiPriority} priority.`
);

      setForm({
        issue_type: "Road Damage",
        description: "",
        location_text: "",
        image: null,
      });

      const fileInput = document.getElementById("report-image");
      if (fileInput) fileInput.value = "";

      await loadDashboard();
    } catch (err) {
      setError(err.message || "Report submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080b14] p-6 text-white">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-14 rounded-2xl bg-white/[0.04]"/>
          <div className="h-28 w-1/2 rounded-2xl bg-white/[0.04]"/>
          <div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map((n)=><div key={n} className="h-32 rounded-2xl bg-white/[0.04]"/>)}</div>
          <div className="h-96 rounded-2xl bg-white/[0.04]"/>
        </div>
      </div>
    );
  }

  const inProgress = reports.filter((r) => r.status === "In Progress").length;
  const resolved = reports.filter((r) => r.status === "Resolved").length;

  return (
    <div className="min-h-screen bg-[#080b14] text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-white/[0.07] bg-[#0a0f1c] px-5 py-6 lg:flex">
        <a href="/" className="mb-10 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/40"><ShieldCheck size={21}/></span>
          <span><span className="block text-[15px] font-bold tracking-tight">CivicLens <b className="text-indigo-400">AI</b></span><span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">Citizen portal</span></span>
        </a>
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">My workspace</p>
        <div className="rounded-xl border border-indigo-400/15 bg-indigo-400/10 px-3 py-3 text-sm font-semibold text-indigo-200"><FileText className="mr-3 inline" size={17}/> My reports</div>
        <div className="mt-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Citizen access</div>
          <p className="break-all text-[11px] leading-relaxed text-slate-500">{user?.email}</p>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#080b14]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500"><ShieldCheck size={19}/></span>
              <span className="font-bold">CivicLens <b className="text-indigo-400">AI</b></span>
            </div>
            <div className="hidden lg:block"><p className="text-xs text-slate-500">Citizen portal / My workspace</p><p className="text-sm font-semibold text-slate-200">Your civic activity</p></div>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden max-w-[240px] truncate text-xs text-slate-500 sm:block">{user?.email}</span>
              <button onClick={handleLogout} className="btn-secondary text-xs"><LogOut size={15}/> Sign out</button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
          <section className="animate-enter mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/15 bg-indigo-400/[0.07] px-3 py-1.5 text-[11px] font-semibold text-indigo-200"><Sparkles size={13}/> COMMUNITY REPORTING</div>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Make your city better<span className="text-indigo-400">.</span></h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">Report local issues, add evidence and follow progress as your community works toward a solution.</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500"><Activity size={15} className="text-emerald-400}/> Your reports are private to your account</div>
          </section>

          <section className="mb-8 grid gap-4 sm:grid-cols-3">
            {[
              {label:"Total reports",value:reports.length,hint:"Issues you have submitted",icon:FileText,tone:"indigo"},
              {label:"In progress",value:inProgress,hint:"Currently being addressed",icon:Clock,tone:"sky"},
              {label:"Resolved",value:resolved,hint:"Marked as complete",icon:CheckCircle2,tone:"emerald"},
            ].map((item)=>(
              <article key={item.label} className="surface interactive-card rounded-2xl p-5">
                <div className="flex items-center justify-between"><p className="text-sm text-slate-400">{item.label}</p><span className={`rounded-xl p-2.5 ${item.tone==="sky"?"bg-sky-400/10 text-sky-300":item.tone==="emerald"?"bg-emerald-400/10 text-emerald-300":"bg-indigo-400/10 text-indigo-300"}`}><item.icon size={18}/></span></div>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{item.value}</p><p className="mt-1 text-xs text-slate-500">{item.hint}</p>
              </article>
            ))}
          </section>

          <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <section className="surface rounded-2xl p-5 sm:p-7">
              <div className="mb-6 flex items-start gap-3">
                <span className="rounded-xl bg-indigo-400/10 p-2.5 text-indigo-300"><PlusCircle size={20}/></span>
                <div><h2 className="text-lg font-semibold text-white">Submit a civic report</h2><p className="mt-1 text-xs leading-5 text-slate-500">Share enough detail to help the team understand the issue.</p></div>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-300" htmlFor="issue-type">Issue type</label>
                  <select id="issue-type" value={form.issue_type} onChange={(e)=>setForm({...form,issue_type:e.target.value})} className="field text-sm">
                    <option>Road Damage</option><option>Garbage Accumulation</option><option>Water Leakage</option><option>Streetlight Problem</option><option>Drainage Problem</option><option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-300" htmlFor="issue-description">Description</label>
                  <textarea id="issue-description" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} placeholder="Describe what happened, how long it has been present and how it affects the area..." rows={5} required className="field resize-y text-sm"/>
                  <p className="mt-1.5 text-[10px] text-slate-600">Clear, specific details help reviewers assess the report.</p>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-300" htmlFor="issue-location"><MapPin size={13} className="mr-1 inline text-indigo-300"/> Location</label>
                  <input id="issue-location" value={form.location_text} onChange={(e)=>setForm({...form,location_text:e.target.value})} placeholder="Area, street or nearby landmark" required className="field text-sm"/>
                  <button type="button" onClick={getCurrentLocation} disabled={gettingLocation} className="btn-secondary mt-2 w-full text-xs sm:w-auto"><MapPin size={14}/>{gettingLocation?"Capturing location...":"Use my current location"}</button>
                  {gpsLocation.latitude !== null && <p className="mt-2 text-xs text-emerald-300">GPS captured · {gpsLocation.latitude.toFixed(5)}, {gpsLocation.longitude.toFixed(5)}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-300" htmlFor="report-image"><Camera size={13} className="mr-1 inline text-indigo-300"/> Supporting image <span className="font-normal text-slate-500">(optional)</span></label>
                  <label htmlFor="report-image" className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-6 text-center transition hover:border-indigo-400/40 hover:bg-indigo-400/[0.04]">
                    <span className="mb-2 rounded-xl bg-white/[0.06] p-2.5 text-slate-300"><Camera size={19}/></span>
                    <span className="text-xs font-medium text-slate-200">{form.image ? form.image.name : "Choose a photo to upload"}</span>
                    <span className="mt-1 text-[10px] text-slate-500">JPG, PNG or WEBP · maximum 5 MB</span>
                    <input id="report-image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e)=>{
                      const file=e.target.files?.[0];
                      if(file && file.size>5*1024*1024){setError("Image must be smaller than 5 MB.");e.target.value="";return;}
                      setError("");setForm({...form,image:file||null});
                    }}/>
                  </label>
                </div>
                {message && <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] px-4 py-3 text-sm text-emerald-200">{message}</div>}
                {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-200">{error}</div>}
                <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">{submitting?"Submitting report...":"Submit civic report"} {!submitting&&<ArrowRight size={16}/>}</button>
                <p className="text-center text-[10px] leading-5 text-slate-600">Your report and attached evidence are stored securely in your account.</p>
              </form>
            </section>

            <section className="surface rounded-2xl p-5 sm:p-7">
              <div className="mb-6 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3"><span className="rounded-xl bg-sky-400/10 p-2.5 text-sky-300"><FileText size={20}/></span><div><h2 className="text-lg font-semibold text-white">My reports</h2><p className="mt-1 text-xs text-slate-500">Follow the latest status of your submissions.</p></div></div>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-slate-400">{reports.length} total</span>
              </div>
              {reports.length===0 ? (
                <div className="rounded-xl border border-dashed border-white/10 px-5 py-14 text-center"><AlertCircle className="mx-auto mb-3 text-slate-600" size={28}/><p className="text-sm font-medium text-slate-300">Nothing reported yet</p><p className="mt-1 text-xs text-slate-500">Your submitted civic issues will appear here.</p></div>
              ) : (
                <div className="space-y-3">
                  {reports.map((report)=>(
                    <article key={report.id} className="interactive-card rounded-xl border border-white/[0.08] bg-[#0b1120] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{report.created_at?new Date(report.created_at).toLocaleDateString():"Submitted report"}</p><h3 className="mt-1 text-sm font-semibold text-white">{report.issue_type}</h3><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={12}/>{report.location_text}</p></div>
                        <span className={`status-pill ${statusStylesForCitizen(report.status)}`}>{report.status||"Reported"}</span>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-xs leading-5 text-slate-400">{report.description}</p>
                      {report.image_url && <a href={report.image_url} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-lg border border-white/10"><img src={report.image_url} alt="Your submitted civic issue" className="max-h-48 w-full object-cover"/></a>}
                      {report.ai_analysis && <div className="mt-3 rounded-lg border border-indigo-400/15 bg-indigo-400/[0.05] p-3"><p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-indigo-200"><Sparkles size={13}/> AI-assisted assessment</p><p className="whitespace-pre-line text-xs leading-5 text-slate-300">{report.ai_analysis}</p></div>}
                      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3"><span className="text-[10px] text-slate-600">{report.created_at?new Date(report.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):""}</span><span className="text-[10px] text-slate-500">Priority: <b className="text-slate-300">{report.priority||"Medium"}</b></span></div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
          <footer className="py-6 text-center text-[11px] text-slate-600">CivicLens AI · Your voice helps improve your community</footer>
        </main>
      </div>
    </div>
  );
}

function statusStylesForCitizen(status) {
  if (status === "Resolved") return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  if (status === "In Progress") return "border-sky-400/20 bg-sky-400/10 text-sky-300";
  return "border-amber-400/20 bg-amber-400/10 text-amber-300";
}
