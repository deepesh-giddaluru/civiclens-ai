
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
