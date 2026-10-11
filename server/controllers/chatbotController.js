import { askGemini } from "../services/geminiService.js";

export async function chatWithBot(req, res) {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        message: "Messages must be provided as an array.",
      });
    }

    if (messages.length === 0) {
      return res.status(400).json({
        message: "Please provide a message.",
      });
    }

    const recentMessages = messages.slice(-12);

    const validMessages = recentMessages.filter(
      (message) =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string" &&
        message.content.trim().length > 0
    );

    if (validMessages.length === 0) {
      return res.status(400).json({
        message: "No valid messages were provided.",
      });
    }

    const reply = await askGemini(validMessages);

    return res.status(200).json({
      reply,
    });
  } catch (error) {
    console.error("=================================");
    console.error("CONNECTFUND CHATBOT ERROR");
    console.error("=================================");
    console.error(error);
    console.error("=================================");

    return res.status(500).json({
      message:
        "The CONNECTFUND AI assistant is temporarily unavailable.",
    });
  }
}