const genai = require("@google/generative-ai");

// create client
const client = new genai.GenerativeAI({
  apiKey: process.env.GEMINI_API_KEY
});

// inside your route
const response = await client.getModel("gemini-1.5-turbo").generateContent({
  input: userMessage
});

const replyText = response?.output?.[0]?.content?.[0]?.text || "⚠️ Could not generate response.";
res.json({ response: replyText });
