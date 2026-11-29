
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LogOut,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  
async function fetchReports() {
  setLoading(true);
  setError("");

  try {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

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
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}


  async function updateReport(id, field, value) {
    setUpdatingId(id);
    setError("");

    const { error } = await supabase
      .from("reports")
      .update({ [field]: value })
      .eq("id", id);

    if (error) {
      setError("Update failed: " + error.message);
    } else {
      setReports((current) =>
        current.map((report) =>
          report.id === id
            ? { ...report, [field]: value }
            : report
        )
      );
    }

    setUpdatingId(null);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const reported = reports.filter(
    (r) => r.status === "Reported"
  ).length;

  const inProgress = reports.filter(
    (r) => r.status === "In Progress"
  ).length;

  const resolved = reports.filter(
    (r) => r.status === "Resolved"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center text-white">
        Loading admin dashboard...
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
              <p className="text-xs text-slate-400">
                Administrator Dashboard
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchReports}
              className="rounded-lg border border-white/10 p-2 hover:bg-white/10"
              title="Refresh reports"
            >
              <RefreshCw size={18} />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm text-indigo-400">
            Administration Portal
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            Civic Issue Management
          </h2>
          <p className="mt-2 text-slate-400">
            Monitor citizen complaints and manage resolution progress.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Reports",
              value: reports.length,
              icon: FileText,
            },
            {
              label: "Reported",
              value: reported,
              icon: AlertTriangle,
            },
            {
              label: "In Progress",
              value: inProgress,
              icon: Clock,
            },
            {
              label: "Resolved",
              value: resolved,
              icon: CheckCircle2,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <item.icon className="mb-3 text-indigo-400" />
              <p className="text-sm text-slate-400">
                {item.label}
              </p>
              <p className="mt-2 text-3xl font-bold">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold">
                Citizen Reports
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Review and update submitted civic issues.
              </p>
            </div>
            <FileText className="text-indigo-400" />
          </div>

          {reports.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              No citizen reports available yet.
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <article
                  key={report.id}
                  className="rounded-xl border border-white/10 bg-[#101827] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h4 className="text-lg font-semibold">
                        {report.issue_type}
                      </h4>
                      <p className="mt-1 text-sm text-slate-400">
                        {report.location_text}
                      </p>
                      {report.latitude != null && report.longitude != null && (
  <div className="mt-2 text-sm text-indigo-300">
    <p>
      Latitude: {Number(report.latitude).toFixed(6)}
    </p>
    <p>
      Longitude: {Number(report.longitude).toFixed(6)}
    </p>

    <a
      href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-block text-blue-400 hover:text-blue-300 underline"
    >
      View Location on Google Maps ↗
    </a>
  </div>
)}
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
 {report.image_url && (
  <img
    src={report.image_url}
    alt="Reported civic issue"
    className="mt-4 w-full max-w-md h-56 object-cover rounded-lg border border-white/10"
  />
)}
                      <p className="mt-3 text-xs text-slate-500">
                        Submitted:{" "}
                        {new Date(report.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3">
                      <label className="text-xs text-slate-400">
                        Priority
                        <select
                          value={report.priority || "Medium"}
                          disabled={updatingId === report.id}
                          onChange={(e) =>
                            updateReport(
                              report.id,
                              "priority",
                              e.target.value
                            )
                          }
                          className="mt-1 block rounded-lg border border-white/10 bg-[#080b14] p-2 text-sm text-white"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                      </label>

                      <label className="text-xs text-slate-400">
                        Status
                        <select
                          value={report.status || "Reported"}
                          disabled={updatingId === report.id}
                          onChange={(e) =>
                            updateReport(
                              report.id,
                              "status",
                              e.target.value
                            )
                          }
                          className="mt-1 block rounded-lg border border-white/10 bg-[#080b14] p-2 text-sm text-white"
                        >
                          <option value="Reported">Reported</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </label>

                      {updatingId === report.id && (
                        <span className="text-xs text-indigo-300">
                          Saving...
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
