// server.js

// 1️⃣ IMPORT REQUIRED PACKAGES
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { TranslationServiceClient } = require("@google-cloud/translate");

// 2️⃣ CONFIGURATION
dotenv.config();
const app = express();
const PORT = 5000;

// 3️⃣ MIDDLEWARE
app.use(cors());
app.use(express.json());

// 4️⃣ GOOGLE TRANSLATION CLIENT
const client = new TranslationServiceClient({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

const projectId = process.env.GOOGLE_PROJECT_ID;
const location = "global";

// 5️⃣ TRANSLATION API ROUTE
app.post("/translate", async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text || !targetLanguage) {
      return res.status(400).json({ error: "Text and targetLanguage required" });
    }

    const request = {
      parent: `projects/${projectId}/locations/${location}`,
      contents: [text],
      mimeType: "text/plain",
      targetLanguageCode: targetLanguage,
    };

    const [response] = await client.translateText(request);

    res.json({
      translatedText: response.translations[0].translatedText,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Translation failed" });
  }
});

// 6️⃣ SERVER START
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
