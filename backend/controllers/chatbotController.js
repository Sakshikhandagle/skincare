const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.askChatbot = async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) return res.status(400).json({ reply: "Message required" });

    // Using correct Gemini 1.5-turbo call
    const model = client.getGenerativeModel({ model: process.env.MODEL || "gemini-1.5-turbo" });
    const result = await model.generateContent({ text: userMessage });

    const replyText = result.response?.[0]?.text || "⚠️ Could not generate response.";
    res.json({ reply: replyText });
  } catch (err) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ reply: "Error connecting to Gemini API." });
  }
};
