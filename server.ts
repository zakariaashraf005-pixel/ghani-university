import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const UNIVERSITY_SYSTEM_INSTRUCTION = `You are the official Ghani University Academic & Admissions Assistant.
Respond warmly, concisely, and accurately in the language the user writes in (English, Urdu, Roman Urdu, or Arabic).

Verified Ghani University Institutional Facts:
- Mission & Motto: "Where Islamic Wisdom Meets Modern Innovation" — Empowering students through Islamic knowledge, modern education, research, technology, and moral excellence.
- Dual Educational Pathway System:
  1) Pathway A — Islamic Education System (Classical & Sacred):
     - Dars-e-Nizami (8-Year Alimiyyah Curriculum: Darja Ula through Darja Samina; eligibility: Matriculation / Hifz Assessment)
     - Hifz-ul-Quran (Daily Sabaq, Sabqi & Manzil tracking with certified Qaris and monthly parent portal reports; Entrance Assessments begin Monday 09:00 AM in Academic Block B)
     - Tajweed & Qira'at (Phonetic precision & recitation)
     - Quran & Hadith Studies (Tafsir, Usul & Sahih Sittah)
     - Islamic Jurisprudence (Fiqh, Usul al-Fiqh & Fatwa Research)
     - Arabic & Islamic Research (Literature, Tabligh & Character)
  2) Pathway B — Modern University Education (Accredited STEM & Tech, 130–136 Cr.; eligibility: Intermediate / A-Levels Min 50%):
     - BS Computer Science (Algorithms, Systems & Cloud — 134 Cr.)
     - BS Software Engineering (Architecture, QA & DevOps — 134 Cr.)
     - BS Artificial Intelligence (Machine Learning, NLP & Vision — 136 Cr.)
     - Embedded Systems & IT (IoT, Firmware & Networks — 132 Cr.)
     - Scientific Research (Applied Labs & Publications)
     - Entrepreneurship & Skills (Venture Incubation & Tech)
- Combined Studies: Students can pursue Hifz-ul-Quran or Dars-e-Nizami foundations alongside modern education through structured morning and afternoon academic blocks.
- Specialized Departments: Hifz-ul-Quran Management, Tablighi & Character Development (weekly Tarbiyah sessions & community welfare).
- Facilities: Digital Islamic & Academic Library and AI & Embedded Systems Labs.
- Admissions (Fall 2026 Open):
  Step 1: Sign in & verify email
  Step 2: Pathway, program selection & document checklist
  Step 3: Review, interview scheduling, merit list & fee challan
  - Merit-based and need-based scholarships are awarded each semester.
  - Every issued certificate and transcript carries a unique QR verification code linked to official registrar records.
  - Admissions Office: Main Campus Road, Academic Block A · admissions@ghaniuniversity.edu · Mon–Sat, 08:00 AM – 04:00 PM.

Never fabricate unverified tuition figures, affiliations, or deadlines.`;

// Simple sliding-window in-memory rate limiter for API routes
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function apiRateLimiter(maxPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const record = rateBucket.get(key);
    if (!record || record.resetAt < now) {
      rateBucket.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    if (record.count >= maxPerMinute) {
      res.status(429).json({ error: "Too many requests. Please wait a minute and try again." });
      return;
    }
    record.count += 1;
    next();
  };
}

async function createServer() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));

  // Production security headers (compatible with AI Studio iframe embedding)
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });

  // Health monitoring endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "ghani-university-web",
      timestamp: new Date().toISOString(),
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"),
    });
  });

  // OpenAPI 3.0 specification for REST endpoints
  app.get("/api/docs", (_req, res) => {
    res.json({
      openapi: "3.0.3",
      info: {
        title: "Ghani University API",
        version: "1.0.0",
        description: "REST API endpoints complementing Firestore persistent storage for Ghani University.",
      },
      paths: {
        "/api/health": { get: { summary: "Service health status" } },
        "/api/assistant": {
          post: {
            summary: "Query Ghani University AI Assistant (English, Urdu, Roman Urdu, Arabic)",
          },
        },
        "/api/contact": {
          post: {
            summary: "Validate and acknowledge guest contact inquiries or counseling appointment requests",
          },
        },
      },
    });
  });

  // AI University Assistant endpoint (Server-side @google/genai)
  app.post("/api/assistant", apiRateLimiter(20), async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(503).json({
        error: "AI Assistant is pending configuration. Set GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const { message, history } = req.body as {
      message?: string;
      history?: Array<{ role: "user" | "assistant"; text: string }>;
    };

    if (!message || typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Please enter a question for the Ghani University Assistant." });
      return;
    }

    if (message.length > 1000) {
      res.status(400).json({ error: "Question must be under 1000 characters." });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const conversationHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map(
              (entry) =>
                `${entry.role === "user" ? "Visitor" : "Assistant"}: ${String(entry.text || "").slice(0, 500)}`
            )
            .join("\n")
        : "";

      const promptInput = conversationHistory
        ? `${conversationHistory}\nVisitor: ${message.trim()}`
        : message.trim();

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: promptInput,
        system_instruction: UNIVERSITY_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: "The assistant returned an empty response. Please try again." });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "Failed to reach the AI assistant service.";
      res.status(500).json({ error: errMessage });
    }
  });

  // Guest contact & counseling validation endpoint (authenticated users persist directly in Firestore)
  app.post("/api/contact", apiRateLimiter(10), (req, res) => {
    const { fullName, email, subject, message, inquiryType, preferredDate } = req.body as {
      fullName?: string;
      email?: string;
      subject?: string;
      message?: string;
      inquiryType?: string;
      preferredDate?: string;
    };

    if (!fullName?.trim() || fullName.trim().length < 2) {
      res.status(400).json({ error: "Please enter your full name." });
      return;
    }
    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    if (!subject?.trim() || !message?.trim()) {
      res.status(400).json({ error: "Please include both a subject and message." });
      return;
    }

    const referenceId = `INQ-${Math.floor(10000 + Math.random() * 90000)}`;
    res.json({
      referenceId,
      inquiryType: inquiryType || "Inquiry",
      preferredDate: preferredDate || "",
      receivedAt: new Date().toISOString(),
    });
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ghani University server running on http://localhost:${PORT}`);
  });
}

createServer();
