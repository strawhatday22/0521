import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Google GenAI initialization
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("WARNING: GEMINI_API_KEY is not defined inside server.ts.");
  }

  // Translation route
  app.post("/api/translate", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || typeof text !== "string" || text.trim() === "") {
        return res.status(400).json({ error: "올바른 한국어 텍스트를 입력해주세요." });
      }

      if (!ai) {
        // Fallback or demo mode when key is absent
        console.warn("Demo mode Translation.");
        return res.json({
          english: `Good morning/hello! I want to share: "${text}"`,
          japanese: `こんにちは/おはようございます！伝えたいこと: "${text}"`,
          chinese: `你好/生于清晨！我想表达: "${text}"`
        });
      }

      const prompt = `Translate the following Korean text into English, Japanese, and Chinese. 
Translate to natural, high-quality, polite, everyday conversations.
Korean Text: "${text}"

Provide the translation to each language. Return a JSON object with properties 'english', 'japanese', and 'chinese'.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              english: {
                type: Type.STRING,
                description: "Natural everyday spoken English translation."
              },
              japanese: {
                type: Type.STRING,
                description: "Natural everyday spoken Japanese translation (formal/polite or standard daily usage)."
              },
              chinese: {
                type: Type.STRING,
                description: "Natural everyday spoken Chinese translation (standard, elegant daily usage)."
              }
            },
            required: ["english", "japanese", "chinese"]
          }
        }
      });

      const replyText = response.text;
      if (!replyText) {
        return res.status(500).json({ error: "Gemini API로부터 번역 결과를 수신하지 못했습니다." });
      }

      const parsed = JSON.parse(replyText.trim());
      res.json(parsed);

    } catch (error: any) {
      console.error("Translation error details:", error);
      res.status(500).json({ error: error?.message || "번역을 생성하는 중 서버 오류가 발생했습니다." });
    }
  });

  // Serve static assets in development or production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
