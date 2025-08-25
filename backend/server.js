const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const genai = require("@google/generative-ai");

dotenv.config();

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
  })
);

// MongoDB connect
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// Chatbot route
app.post("/api/chatbot/ask", async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) return res.status(400).json({ response: "Message required" });

    // Use chat completions from genai directly
    const response = await genai.chat.completions.create({
      model: "gemini-1.5-turbo",
      messages: [{ role: "user", content: userMessage }],
      max_output_tokens: 500,
      apiKey: process.env.GEMINI_API_KEY, // Gemini API key from .env
    });

    const replyText =
      response?.candidates?.[0]?.content?.[0]?.text || "⚠️ Could not generate response.";

    res.json({ reply: replyText });
  } catch (err) {
    console.error("Gemini Error:", err);
    res.status(500).json({ response: "Server error. Please check backend log." });
  }
});


// Auth routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Predict routes
const predictRoutes = require("./routes/predictRoutes");
app.use("/api/predict", predictRoutes);

// Chatbot routes
const chatbotRoutes = require("./routes/chatbotRoutes");
app.use("/api/chatbot", chatbotRoutes);

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
