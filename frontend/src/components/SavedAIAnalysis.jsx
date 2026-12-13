import React from "react";

function parseAnalysis(raw = "") {
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const get = (label) => lines.find((line) => line.toLowerCase().startsWith(`${label.toLowerCase()}:`))?.slice(label.length + 1).trim() || "";
  const confidenceMatch = get("Classification confidence").match(/(\d+(?:\.\d+)?)%?/);
  const severityMatch = get("Severity distribution").match(/Low\s+(\d+(?:\.\d+)?)%?,?\s*Medium\s+(\d+(?:\.\d+)?)%?,?\s*High\s+(\d+(?:\.\d+)?)%?/i);
  const actionsText = get("Recommended actions");
  return {
    category: get("Category"),
    confidence: confidenceMatch ? Math.min(100, Number(confidenceMatch[1])) : null,
    severity: severityMatch ? [Number(severityMatch[1]), Number(severityMatch[2]), Number(severityMatch[3])] : null,
    translated: get("Translated text"),
    summary: get("Summary"),
    actions: actionsText ? actionsText.split(/;\s*/).filter(Boolean) : [],
    source: get("Analysis source"),
  };
}

function MetricBar({ label, value, color }) {
  return (
    <div className="mt-2">
      <div className="mb-1 flex justify-between gap-3 text-xs text-slate-300">
        <span>{label}</span><strong>{Math.round(value)}%</strong>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-700/80">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

export default function SavedAIAnalysis({ value }) {
  if (!value) return null;
  const parsed = parseAnalysis(value);
  const hasStructuredData = parsed.confidence !== null || parsed.severity || parsed.category;

  return (
    <section className="mt-3 rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-blue-300">AI Analysis</h4>
        {parsed.category && <span className="rounded-full bg-blue-400/10 px-2 py-1 text-xs text-blue-200">{parsed.category}</span>}
      </div>
      {hasStructuredData ? (
        <>
          {parsed.confidence !== null && <MetricBar label="Classification confidence" value={parsed.confidence} color="bg-cyan-400" />}
          {parsed.severity && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-slate-300">Severity distribution</p>
              <MetricBar label="Low" value={parsed.severity[0]} color="bg-emerald-400" />
              <MetricBar label="Medium" value={parsed.severity[1]} color="bg-amber-400" />
              <MetricBar label="High" value={parsed.severity[2]} color="bg-rose-400" />
            </div>
          )}
          {parsed.translated && <div className="mt-4"><p className="text-xs font-semibold text-slate-300">Translated complaint</p><p className="mt-1 text-sm text-slate-100">{parsed.translated}</p></div>}
          {parsed.summary && <div className="mt-3"><p className="text-xs font-semibold text-slate-300">Summary</p><p className="mt-1 text-sm text-slate-100">{parsed.summary}</p></div>}
          {parsed.actions.length > 0 && <div className="mt-3"><p className="text-xs font-semibold text-slate-300">Recommended actions</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-100">{parsed.actions.map((action, index) => <li key={index}>{action}</li>)}</ul></div>}
          {parsed.source && <p className="mt-3 text-[11px] text-slate-400">Analysis source: {parsed.source}. Confidence values are model estimates, not calibrated probabilities.</p>}
        </>
      ) : (
        <p className="mt-2 whitespace-pre-line text-sm text-slate-200">{value}</p>
      )}
    </section>
  );
}
