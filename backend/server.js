
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://civiclens-ai-roan.vercel.app"
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CivicLens AI backend running on port ${PORT}`);
});
