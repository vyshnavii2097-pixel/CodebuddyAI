import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-3.5-flash-lite";
const SUPPORTED_LANGUAGES = new Set(["Python", "Java", "C", "C++", "JavaScript"]);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage === "MISSING_API_KEY") {
    return {
      status: 503,
      message:
        "Gemini AI is not configured yet. Please make sure your GEMINI_API_KEY is set in Settings > Secrets.",
    };
  }
  if (
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("PERMISSION_DENIED") ||
    rawMessage.includes("403")
  ) {
    return {
      status: 403,
      message:
        "The Gemini API key appears invalid or lacks permission. Please verify your API key in Settings > Secrets.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    return {
      status: 429,
      message:
        "CodeBuddy AI is experiencing high request volume right now. Please wait a few seconds and try again.",
    };
  }
  return {
    status: 502,
    message:
      "CodeBuddy AI had trouble reaching Gemini right now. Please try again in a moment.",
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isNonRetryable =
        msg === "MISSING_API_KEY" ||
        msg.includes("API_KEY_INVALID") ||
        msg.includes("PERMISSION_DENIED") ||
        msg.includes("INVALID_ARGUMENT") ||
        msg.includes("400") ||
        msg.includes("403");
      if (isNonRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description:
        "A friendly 1 to 2 sentence plain-English summary of what the program intends to do.",
    },
    difficulty: {
      type: "string",
      enum: ["Beginner", "Intermediate", "Advanced"],
      description: "Difficulty level of the submitted code for a learner.",
    },
    difficultyReason: {
      type: "string",
      description: "One short sentence explaining why this difficulty level fits.",
    },
    lineByLine: {
      type: "array",
      description:
        "Line-by-line explanation for every meaningful non-empty line in the code. Never skip important lines.",
      items: {
        type: "object",
        properties: {
          lineNumber: {
            type: "integer",
            description: "1-indexed line number from the user's submitted code.",
          },
          originalCode: {
            type: "string",
            description: "Exact code on that line.",
          },
          simpleExplanation: {
            type: "string",
            description:
              "Extremely simple English explanation of what this line does, covering variables, functions, loops, or conditions.",
          },
          example: {
            type: "string",
            description:
              "A short beginner-friendly example or mental model illustrating this line, or empty string if self-evident.",
          },
        },
        required: ["lineNumber", "originalCode", "simpleExplanation", "example"],
      },
    },
    errorStatus: {
      type: "string",
      enum: ["clean", "warnings_only", "errors_found"],
      description:
        "clean if no issues exist; warnings_only if only potential edge cases exist; errors_found if confirmed syntax, runtime, or logic errors exist.",
    },
    statusMessage: {
      type: "string",
      description: "One clear sentence summarizing the error analysis result.",
    },
    errors: {
      type: "array",
      description:
        "List of confirmed errors or possible runtime/logical warnings. Do NOT invent errors if the code is valid.",
      items: {
        type: "object",
        properties: {
          severity: {
            type: "string",
            enum: ["error", "warning"],
            description:
              "error for confirmed syntax, runtime, or logical bugs; warning for possible edge cases or risky patterns.",
          },
          errorName: {
            type: "string",
            description: "Clear name of the error, e.g. ZeroDivisionError or Missing Semicolon.",
          },
          lineNumber: {
            type: "integer",
            description: "1-indexed line number where the issue occurs, or 0 if general.",
          },
          whyItOccurs: {
            type: "string",
            description: "Beginner-friendly explanation of why this error or warning happens.",
          },
          howToFix: {
            type: "string",
            description: "Clear actionable instructions on how to fix the issue.",
          },
          correctedSnippet: {
            type: "string",
            description: "Small corrected snippet demonstrating the fix for this issue.",
          },
        },
        required: [
          "severity",
          "errorName",
          "lineNumber",
          "whyItOccurs",
          "howToFix",
          "correctedSnippet",
        ],
      },
    },
    improvedCode: {
      type: "object",
      properties: {
        hasCorrections: {
          type: "boolean",
          description: "True if fixes or meaningful improvements were applied to the code.",
        },
        correctedCode: {
          type: "string",
          description:
            "Complete corrected or improved version of the program in the same language, preserving the original program's intention.",
        },
        explanationOfChanges: {
          type: "array",
          items: { type: "string" },
          description: "Bullet-point list explaining each change made.",
        },
        whyCorrectionWorks: {
          type: "string",
          description:
            "Simple explanation of why the corrected code prevents errors and works reliably.",
        },
      },
      required: [
        "hasCorrections",
        "correctedCode",
        "explanationOfChanges",
        "whyCorrectionWorks",
      ],
    },
    concepts: {
      type: "array",
      description:
        "Programming concepts actually used in the submitted code (e.g. Variables, Arithmetic Operators, Conditional Statements, Loops, Functions, Print Statements).",
      items: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Name of the programming concept.",
          },
          category: {
            type: "string",
            description: "Short category label such as Fundamentals, Control Flow, Data Structures, or Functions.",
          },
          simpleExplanation: {
            type: "string",
            description: "Beginner-friendly explanation of the concept in plain English.",
          },
          realWorldAnalogy: {
            type: "string",
            description: "Relatable everyday analogy helping a beginner visualize the concept.",
          },
          codeExample: {
            type: "string",
            description: "Short clean code example in the selected language.",
          },
        },
        required: [
          "name",
          "category",
          "simpleExplanation",
          "realWorldAnalogy",
          "codeExample",
        ],
      },
    },
  },
  required: [
    "summary",
    "difficulty",
    "difficultyReason",
    "lineByLine",
    "errorStatus",
    "statusMessage",
    "errors",
    "improvedCode",
    "concepts",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { language, code } = req.body ?? {};

      if (typeof language !== "string" || !SUPPORTED_LANGUAGES.has(language)) {
        res.status(400).json({
          error: "Please select a supported language: Python, Java, C, C++, or JavaScript.",
        });
        return;
      }

      if (typeof code !== "string" || code.trim().length === 0) {
        res.status(400).json({
          error: "Please enter or paste some code before clicking Explain My Code.",
        });
        return;
      }

      if (code.length > 20000) {
        res.status(400).json({
          error: "Code snippet is too long (maximum 20,000 characters).",
        });
        return;
      }

      const ai = getGeminiClient();

      const numberedLines = code
        .split(/\r?\n/)
        .map((line, index) => `${index + 1}: ${line}`)
        .join("\n");

      const systemInstruction = [
        "You are CodeBuddy AI, a warm, encouraging, crystal-clear programming tutor for beginners.",
        "Your tagline is: 'Don't just run code. Understand it.'",
        "Analyze the user's submitted code accurately without ever claiming that you executed it in a runtime.",
        "Rules you MUST follow:",
        "1. Explain every meaningful line in extremely simple English. Do not skip important lines. Explain variables, operators, loops, conditions, functions, and print/output statements clearly with brief examples where useful.",
        "2. Error detection must be truthful and grounded in the code. NEVER invent errors if the code is valid. Clearly separate confirmed bugs/runtime crashes ('error') from potential edge-case risks ('warning'). Identify exact 1-indexed line numbers when identifiable.",
        "3. In improvedCode, preserve the original intention of the program. Fix any detected bugs cleanly (for example, guarding division by zero with a conditional check before dividing, and providing a safe non-zero example value or clear else branch). Explain why the correction works.",
        "4. Identify the actual programming concepts present in the submitted code (such as Variables, Arithmetic Operators, Conditional Statements, Print Statements, For Loops, While Loops, Functions, Arrays, Strings, OOP) and explain each with simple language and a real-world analogy.",
      ].join("\n");

      const userPrompt = `Programming Language: ${language}

Submitted Code (with 1-indexed line numbers):
\`\`\`${language.toLowerCase()}
${numberedLines}
\`\`\`

Analyze this exact ${language} code and return the structured JSON educational breakdown.`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: MODEL_NAME,
          system_instruction: systemInstruction,
          input: userPrompt,
          generation_config: { thinking_level: "low" },
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: ANALYSIS_SCHEMA,
          },
        })
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: "Gemini returned an empty response. Please try analyzing your code again.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      console.error("Error in /api/analyze:", err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { language, code, analysisContext, history, question } = req.body ?? {};

      if (typeof question !== "string" || question.trim().length === 0) {
        res.status(400).json({ error: "Please type a question for CodeBuddy." });
        return;
      }

      if (question.length > 2000) {
        res.status(400).json({ error: "Question is too long (maximum 2,000 characters)." });
        return;
      }

      const safeLanguage =
        typeof language === "string" && SUPPORTED_LANGUAGES.has(language)
          ? language
          : "Python";
      const safeCode = typeof code === "string" ? code.slice(0, 12000) : "";

      const ai = getGeminiClient();

      const contextSummary = analysisContext
        ? JSON.stringify(analysisContext).slice(0, 8000)
        : "No prior analysis run yet.";

      const systemInstruction = [
        "You are CodeBuddy AI, a friendly, patient personal coding tutor helping a beginner understand their code.",
        "Speak in simple, encouraging English. Keep answers clear, structured, and directly tied to the student's submitted code.",
        "Never pretend you ran the code in a compiler/interpreter; explain based on reading and tracing the code.",
        `Current Language: ${safeLanguage}`,
        "Current Student Code:",
        safeCode ? `\`\`\`\n${safeCode}\n\`\`\`` : "(Editor is currently empty)",
        "Current CodeBuddy Analysis Context:",
        contextSummary,
      ].join("\n\n");

      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (item) =>
                item &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.content === "string" &&
                item.content.trim().length > 0
            )
            .slice(-12)
        : [];

      const interactionInput = [
        ...safeHistory.map((msg) => ({
          type: msg.role === "user" ? ("user_input" as const) : ("model_output" as const),
          content: [{ type: "text" as const, text: msg.content }],
        })),
        {
          type: "user_input" as const,
          content: [{ type: "text" as const, text: question.trim() }],
        },
      ];

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");

      const stream = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: systemInstruction,
        input: interactionInput,
        generation_config: { thinking_level: "low" },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error("Error in /api/chat:", err);
      const formatted = formatGeminiError(err);
      if (!res.headersSent) {
        res.status(formatted.status).json({ error: formatted.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`CodeBuddy AI server running on http://0.0.0.0:${PORT}`);
  });
  server.setTimeout(180_000);
}

startServer();
