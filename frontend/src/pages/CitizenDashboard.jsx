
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
  Mic,
  Square,
  Languages,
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


  // Voice and multilingual NLP state
  const [sourceLanguage, setSourceLanguage] = useState("auto");
  const [targetLanguage, setTargetLanguage] = useState("English");
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [nlpResult, setNlpResult] = useState(null);
  const [nlpError, setNlpError] = useState("");
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [speechRecognition, setSpeechRecognition] = useState(null);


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


  const NLP_API = import.meta.env.VITE_API_BASE_URL ||
    "https://civiclens-ai-backend-ejws.onrender.com";

  


function startVoiceRecording() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setNlpError("Please use Google Chrome for voice input.");
    return;
  }

  const recognition = new SpeechRecognition();

  const languageMap = {
    auto: "en-IN",
    te: "te-IN",
    telugu: "te-IN",
    hi: "hi-IN",
    hindi: "hi-IN",
    en: "en-IN",
    english: "en-IN",
  };

  recognition.lang =
    languageMap[String(sourceLanguage).toLowerCase()] || "en-IN";

  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onstart = () => {
    setRecording(true);
    setNlpError("");
    setMessage("Listening... Speak your complaint.");
  };

  recognition.onresult = (event) => {
    let transcript = "";

    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript + " ";
    }

    transcript = transcript.trim();

    if (transcript) {
      setForm((current) => ({
        ...current,
        description: transcript,
      }));
    }
  };

  recognition.onerror = (event) => {
    setRecording(false);
    setNlpError("Voice recognition error: " + event.error);
  };

  recognition.onend = () => {
    setRecording(false);
    setMessage("Voice input completed. Review your complaint.");
  };

  try {
    recognition.start();
  } catch (error) {
    setRecording(false);
    setNlpError(error.message);
  }
}



function stopVoiceRecording() {
  if (speechRecognition) {
    speechRecognition.stop();
  }

  setRecording(false);
}



  async function runNlpAnalysis() {
    if (!form.description.trim()) {
      setNlpError("Enter or record a complaint before analysis.");
      return;
    }
    setAnalyzing(true);
    setNlpError("");
    setNlpResult(null);
    try {
      const response = await fetch(`${NLP_API}/api/nlp/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: form.description.trim(),
          issue_type: form.issue_type,
          originalLanguage: sourceLanguage,
          targetLanguage
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "NLP analysis failed.");
      setNlpResult(data);
      if (data.translatedText) {
        setMessage("Analysis complete. Review the translation and results before submitting.");
      }
    } catch (error) {
      setNlpError(error.message || "Unable to analyze this complaint.");
    } finally {
      setAnalyzing(false);
    }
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

let result = nlpResult;
if (!result) {
  const nlpResponse = await fetch(`${NLP_API}/api/nlp/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: form.description.trim(),
      issue_type: form.issue_type,
      originalLanguage: sourceLanguage,
      targetLanguage
    }),
  });
  const nlpData = await nlpResponse.json();
  if (!nlpResponse.ok) throw new Error(nlpData.error || "NLP analysis failed.");
  result = nlpData;
}
const aiPriority = result.priority || "Medium";
const aiAnalysis = [
  `Category: ${result.category || form.issue_type}`,
  `Classification confidence: ${Math.round((result.classificationConfidence || 0) * 100)}%`,
  `Severity distribution: Low ${Math.round((result.severity?.low || 0) * 100)}%, Medium ${Math.round((result.severity?.medium || 0) * 100)}%, High ${Math.round((result.severity?.high || 0) * 100)}%`,
  `Translated text: ${result.translatedText || form.description.trim()}`,
  `Summary: ${result.summary || ""}`,
  `Recommended actions: ${(result.recommendedActions || []).join("; ")}`,
  `Analysis source: ${result.analysisSource || "unknown"}`
].filter(Boolean).join("\n");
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
      setNlpResult(null);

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
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center text-white">
        Loading your dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      <header className="border-b border-white/10 bg-[#0c1020]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500 p-2">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold">
                CivicLens <span className="text-indigo-400">AI</span>
              </h1>
              <p className="text-xs text-slate-400">Citizen Dashboard</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <section className="mb-8">
          <p className="text-sm text-indigo-400">Citizen Portal</p>
          <h2 className="mt-2 text-3xl font-bold">
            Welcome to CivicLens AI
          </h2>
          <p className="mt-2 text-slate-400">
            Report civic problems and track their progress.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Signed in as: {user?.email}
          </p>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <FileText className="mb-3 text-indigo-400" />
            <p className="text-sm text-slate-400">Total Reports</p>
            <p className="mt-2 text-3xl font-bold">{reports.length}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Clock className="mb-3 text-orange-400" />
            <p className="text-sm text-slate-400">In Progress</p>
            <p className="mt-2 text-3xl font-bold">
              {reports.filter((r) => r.status === "In Progress").length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <CheckCircle2 className="mb-3 text-emerald-400" />
            <p className="text-sm text-slate-400">Resolved</p>
            <p className="mt-2 text-3xl font-bold">
              {reports.filter((r) => r.status === "Resolved").length}
            </p>
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-6 flex items-center gap-3">
              <PlusCircle className="text-indigo-400" size={23} />
              <h3 className="text-xl font-semibold">Report a Civic Issue</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Issue Type
                </label>
                <select
                  value={form.issue_type}
                  onChange={(e) =>
                    setForm({ ...form, issue_type: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#101827] p-3 text-white"
                >
                  <option>Road Damage</option>
                  <option>Garbage Accumulation</option>
                  <option>Water Leakage</option>
                  <option>Streetlight Problem</option>
                  <option>Drainage Problem</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/[0.06] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles size={18} className="text-indigo-300" />
                  <div>
                    <p className="font-semibold text-white">Voice & multilingual NLP</p>
                    <p className="text-xs text-slate-400">Speak or type, translate, then analyze the complaint.</p>
                  </div>
                </div>
                <div className="mb-3 grid gap-3 sm:grid-cols-2">
                  <label className="text-xs text-slate-300">
                    Spoken language
                    <select value={sourceLanguage} onChange={e=>setSourceLanguage(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#101827] p-2.5 text-sm text-white">
                      <option value="auto">Auto detect</option>
                      <option value="te">Telugu</option>
                      <option value="hi">Hindi</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                  <label className="text-xs text-slate-300">
                    Translate into
                    <select value={targetLanguage} onChange={e=>setTargetLanguage(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#101827] p-2.5 text-sm text-white">
                      <option>English</option><option>Telugu</option><option>Hindi</option>
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!recording ? (
                    <button type="button" onClick={startVoiceRecording} disabled={transcribing || submitting}
                      className="inline-flex items-center gap-2 rounded-lg border border-indigo-300/30 bg-indigo-500/15 px-3 py-2 text-sm text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50">
                      <Mic size={16}/>{transcribing ? "Transcribing..." : "Record complaint"}
                    </button>
                  ) : (
                    <button type="button" onClick={stopVoiceRecording}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-semibold text-white">
                      <Square size={14}/> Stop recording
                    </button>
                  )}
                  <button type="button" onClick={runNlpAnalysis} disabled={analyzing || transcribing || submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-50">
                    <Languages size={16}/>{analyzing ? "Analyzing..." : "Translate & analyze"}
                  </button>
                </div>
                {nlpError && <p className="mt-2 text-xs text-red-300">{nlpError}</p>}
                {nlpResult && (
                  <div className="mt-4 space-y-3 rounded-lg border border-white/10 bg-[#0b1220] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">NLP analysis</p>
                      <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-xs text-emerald-300">{nlpResult.priority} priority</span>
                    </div>
                    <p className="text-xs text-slate-300">Category: {nlpResult.category}</p>
                    <div>
                      <div className="mb-1 flex justify-between text-xs"><span>Classification confidence</span><b>{Math.round((nlpResult.classificationConfidence || 0)*100)}%</b></div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan-400" style={{width:`${Math.max(0,Math.min(100,(nlpResult.classificationConfidence||0)*100))}%`}}/></div>
                    </div>
                    <p className="text-xs font-semibold text-slate-200">Severity distribution</p>
                    {["low","medium","high"].map(level => (
                      <div key={level}>
                        <div className="mb-1 flex justify-between text-xs capitalize text-slate-300"><span>{level}</span><b>{Math.round((nlpResult.severity?.[level] || 0)*100)}%</b></div>
                        <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${level==="high"?"bg-red-400":level==="medium"?"bg-amber-400":"bg-emerald-400"}`} style={{width:`${Math.max(0,Math.min(100,(nlpResult.severity?.[level]||0)*100))}%`}}/></div>
                      </div>
                    ))}
                    <div className="border-t border-white/10 pt-2">
                      <p className="text-xs font-semibold text-slate-200">Translated complaint</p>
                      <p className="mt-1 text-xs text-slate-300">{nlpResult.translatedText}</p>
                    </div>
                    {nlpResult.recommendedActions?.length > 0 && <div>
                      <p className="text-xs font-semibold text-slate-200">Recommended actions</p>
                      <ul className="mt-1 list-disc pl-4 text-xs text-slate-300">{nlpResult.recommendedActions.map((a,i)=><li key={i}>{a}</li>)}</ul>
                    </div>}
                    <p className="text-[10px] text-slate-500">{nlpResult.confidenceNote} · {nlpResult.analysisSource}</p>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the civic issue..."
                  rows="4"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101827] p-3 text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  <MapPin size={15} className="mr-1 inline" />
                  Location
                </label>
                <input
                  value={form.location_text}
                  onChange={(e) =>
                    setForm({ ...form, location_text: e.target.value })
                  }
                  placeholder="Enter area, street or landmark"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#101827] p-3 text-white"
                />
                <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={gettingLocation}
>
                    📍 Use My Current Location
                </button>

{gpsLocation.latitude !== null && (
  <p className="mt-2 text-xs text-green-400">
    GPS location captured successfully!
  </p>
)} 
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  <Camera size={15} className="mr-1 inline" />
                  Upload Issue Image (Optional)
                </label>
                <input
                  id="report-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file && file.size > 5 * 1024 * 1024) {
                      setError("Image must be smaller than 5 MB.");
                      e.target.value = "";
                      return;
                    }

                    setError("");
                    setForm({ ...form, image: file || null });
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#101827] p-3 text-sm text-slate-300"
                />
                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG or WEBP · Maximum 5 MB
                </p>
              </div>

              {message && (
                <p className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
                  {message}
                </p>
              )}

              {error && (
                <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-indigo-500 px-5 py-3 font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Civic Report"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-6 flex items-center gap-3">
              <FileText className="text-indigo-400" size={23} />
              <h3 className="text-xl font-semibold">My Reports</h3>
            </div>

            {reports.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <AlertCircle className="mx-auto mb-3" size={35} />
                <p>No reports submitted yet.</p>
                <p className="mt-2 text-xs">
                  Your submitted reports will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => (
                  <article
                    key={report.id}
                    className="rounded-xl border border-white/10 bg-[#101827] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold">{report.issue_type}</h4>
                        <p className="mt-1 text-xs text-slate-400">
                          {report.location_text}
                        </p>
                      </div>
                      <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
                        {report.status}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-slate-300">
  {report.description}
</p>

{/* AI Analysis */}
{report.ai_analysis && (
  <div className="mt-3 rounded-lg border border-blue-400/30 bg-blue-500/10 p-3">
    <p className="text-sm font-semibold text-blue-300">
      AI Analysis
    </p>
    <p className="mt-1 text-sm text-slate-200 whitespace-pre-line">
      {report.ai_analysis}
    </p>
  </div>
)}

{/* AI Priority */}
<div className="mt-3">
  <span className="text-sm text-slate-300">
    AI Priority:{" "}
  </span>
  <span className={`text-sm font-bold ${
    report.priority === "High"
      ? "text-red-400"
      : report.priority === "Medium"
      ? "text-yellow-400"
      : "text-green-400"
  }`}>
    {report.priority}
  </span>
</div>


{report.image_url && (
  <img
    src={report.image_url}
    alt="Civic issue"
    className="mt-4 w-full max-w-md rounded-xl object-cover"
  />
)}

                    <p className="mt-3 text-xs text-slate-500">
                      {new Date(report.created_at).toLocaleString()}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
