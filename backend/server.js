
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");
const { GoogleGenAI } = require("@google/genai");
const app = express();

app.use(cors({
  origin: [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "https://civiclens-ai-roan.vercel.app",
  "https://civiclens-d9u6krw6-deepesh-giddalurus-projects.vercel.app"
],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "15mb" }));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const gemini = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

app.get("/", (req, res) => {
  res.send("CivicLens AI Backend is running!");
});

// Free rule-based fallback when API is unavailable
function fallbackAnalysis(issueType, description, location) {
  const text = `${issueType} ${description}`.toLowerCase();

  let priority = "Medium";
  let action = "Forward the report to the concerned municipal department for inspection.";

  if (
    text.includes("accident") ||
    text.includes("dangerous") ||
    text.includes("open manhole") ||
    text.includes("electric wire") ||
    text.includes("severe")
  ) {
    priority = "High";
    action = "Arrange an urgent inspection and immediate safety measures.";
  } else if (
    text.includes("minor") ||
    text.includes("small") ||
    text.includes("low risk")
  ) {
    priority = "Low";
    action = "Add this issue to the regular maintenance schedule.";
  }

  return `Priority: ${priority}

Issue: ${issueType || "Civic issue"}

Analysis: ${description}

Location: ${location || "Not provided"}

Recommended Action: ${action}

Note: This is an automated rule-based assessment, not an AI-generated analysis.`;
}

app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { issue_type, description, location } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({
        error: "Issue description is required."
      });
    }

    // Try OpenAI when configured
    if (openai) {
      try {
        const response = await openai.responses.create({
          model: "gpt-4.1-mini",
          input: `Analyze this civic issue:
Type: ${issue_type}
Description: ${description}
Location: ${location}

Suggest priority (Low, Medium, or High),
explain the issue, and recommend an action.`
        });

        if (response.output_text) {
          return res.json({
            analysis: response.output_text,
            source: "openai"
          });
        }
      } catch (apiError) {
        console.error("OpenAI unavailable:", apiError.message);
      }
    }

    // Use fallback if API is unavailable
    const analysis = fallbackAnalysis(
      issue_type,
      description,
      location
    );

    res.json({
      analysis,
      source: "fallback"
    });

  } catch (error) {
    console.error("Analysis error:", error);

    res.status(500).json({
      error: "Analysis failed."
    });
  }
});


// NLP analysis: returns category confidence separately from severity distribution.
function fallbackNlp(text, categoryHint, originalLanguage, targetLanguage) {
  const t = String(text || "").toLowerCase();
  let category = categoryHint || "Other";
  if (/pothole|road|street|crack|road damage/.test(t)) category = "Road Damage";
  else if (/garbage|waste|dump|trash/.test(t)) category = "Garbage Accumulation";
  else if (/water|leak|pipe/.test(t)) category = "Water Leakage";
  else if (/streetlight|street light|lamp|electricity/.test(t)) category = "Streetlight Problem";
  else if (/drain|sewage|overflow/.test(t)) category = "Drainage Problem";

  let severity = { low: 0.2, medium: 0.6, high: 0.2 };
  if (/accident|dangerous|injur|open manhole|electric wire|severe|traffic hazard/.test(t)) {
    severity = { low: 0.05, medium: 0.15, high: 0.8 };
  } else if (/minor|small|slight|low risk/.test(t)) {
    severity = { low: 0.7, medium: 0.25, high: 0.05 };
  }
  const priority = severity.high >= 0.6 ? "High" : severity.low >= 0.6 ? "Low" : "Medium";
  return {
    originalLanguage: originalLanguage || "unknown",
    translatedText: text,
    category,
    classificationConfidence: 0.55,
    severity,
    priority,
    recommendedActions: ["Review the report details", "Arrange an inspection by the concerned team"],
    analysisSource: "rule-based-fallback",
    confidenceNote: "Fallback estimate; not a calibrated model probability."
  };
}

app.post("/api/nlp/analyze", async (req, res) => {
  const { text, issue_type, originalLanguage, targetLanguage = "English" } = req.body || {};
  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Complaint text is required." });
  }

  try {
    if (gemini) {
  try {
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Analyze this civic complaint.

Return JSON with these fields:
originalLanguage, translatedText, category,
classificationConfidence, severity, priority,
recommendedActions, summary.

Severity must contain low, medium and high values
that add up to 1.

Translate the complaint into ${targetLanguage}.
Issue type: ${issue_type || "Not specified"}
Source language: ${originalLanguage || "Auto-detect"}
Complaint: ${text}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text);
    const vals = ["low", "medium", "high"].map(
      key => Number(parsed.severity?.[key])
    );

    if (
      !parsed.category ||
      !Number.isFinite(Number(parsed.classificationConfidence)) ||
      vals.some(v => !Number.isFinite(v) || v < 0 || v > 1) ||
      Math.abs(vals.reduce((a, b) => a + b, 0) - 1) > 0.03
    ) {
      throw new Error("Invalid Gemini response");
    }

    const total = vals.reduce((a, b) => a + b, 0);

    parsed.classificationConfidence = Math.max(
      0, Math.min(1, Number(parsed.classificationConfidence))
    );

    parsed.severity = {
      low: vals[0] / total,
      medium: vals[1] / total,
      high: vals[2] / total
    };

    parsed.priority =
      parsed.severity.high >= 0.6 ? "High" :
      parsed.severity.low >= 0.6 ? "Low" : "Medium";

    parsed.analysisSource = "gemini";
    parsed.confidenceNote = "Model-reported confidence; not calibrated.";

    return res.json(parsed);

  } catch (e) {
    console.error("Gemini NLP error:", e.message);
  }
}

    return res.json(fallbackNlp(text.trim(), issue_type, originalLanguage, targetLanguage));
  } catch (error) {
    console.error("NLP analysis error:", error);
    return res.status(500).json({ error: "NLP analysis failed." });
  }
});

// Send recorded audio as base64 JSON. Audio is processed only on the server;
// the OpenAI API key is never exposed to the browser.
app.post("/api/nlp/transcribe", async (req, res) => {
  const { audioBase64, mimeType = "audio/webm", language } = req.body || {};
  if (!audioBase64 || typeof audioBase64 !== "string") {
    return res.status(400).json({ error: "Audio recording is required." });
  }
  if (!openai) return res.status(503).json({ error: "Voice transcription requires OPENAI_API_KEY on the backend." });
  try {
    const { toFile } = require("openai");
    const buffer = Buffer.from(audioBase64, "base64");
    if (!buffer.length || buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: "Audio must be smaller than 10 MB." });
    }
    const extension = mimeType.includes("ogg") ? "ogg" : mimeType.includes("mp4") ? "mp4" : "webm";
    const file = await toFile(buffer, `civic-complaint.${extension}`, { type: mimeType });
    const transcription = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      ...(language && language !== "auto" ? { language } : {})
    });
    return res.json({ text: transcription.text || "", source: "openai-transcription" });
  } catch (error) {
    console.error("Transcription error:", error.message);
    return res.status(502).json({ error: "Unable to transcribe this recording. Please try again or type the complaint." });
  }
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CivicLens AI backend running on port ${PORT}`);
});
