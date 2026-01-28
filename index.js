import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const upload = multer();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-2.5-flash";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//generate text
app.post("/api/generate/text", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ text: prompt }],
    });

    res.json({ result: response.text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//generate image
app.post("/api/generate/image", upload.single("image"), async (req, res) => {
  try {
    const { prompt } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: file.mimetype,
                data: file.buffer.toString("base64"),
              },
            },
          ],
        },
      ],
    });

    res.json({
      result: response.response.text(),
    });
  } catch (error) {
    console.error("🔥 GEMINI ERROR:", error);
    res.status(500).json({
      error: "Gemini API Error",
      message: error.message,
    });
  }
});

//generate document
app.post(
  "/api/generate/document",
  upload.single("document"),
  async (req, res) => {
    try {
      const { prompt } = req.body;
      const file = req.file;

      if (!file || !prompt) {
        return res
          .status(400)
          .json({ error: "Document and prompt are required" });
      }

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: [
          { text: prompt },
          {
            inline_data: {
              mime_type: file.mimetype,
              data: file.buffer.toString("base64"),
            },
          },
        ],
      });

      res.json({ result: response.text });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },
);

//generate audio
app.post("/api/generate/audio", upload.single("audio"), async (req, res) => {
  try {
    const { prompt } = req.body;
    const file = req.file;

    if (!file || !prompt) {
      return res.status(400).json({ error: "Audio and prompt are required" });
    }

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        { text: prompt },
        {
          inline_data: {
            mime_type: file.mimetype,
            data: file.buffer.toString("base64"),
          },
        },
      ],
    });

    res.json({ result: response.text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
