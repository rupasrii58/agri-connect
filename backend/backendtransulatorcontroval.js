const client = require("../config/googleTranslate");

exports.translateText = async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text || !targetLanguage) {
      return res.status(400).json({ error: "Text and target language required" });
    }

    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || "your-project-id";
    const location = "global";

    const request = {
      parent: `projects/${projectId}/locations/${location}`,
      contents: [text],
      mimeType: "text/plain",
      targetLanguageCode: targetLanguage
    };

    const [response] = await client.translateText(request);

    res.json({
      translatedText: response.translations[0].translatedText
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Translation failed" });
  }
};
