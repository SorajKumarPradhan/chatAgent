import OpenAI from "openai";
import "dotenv/config";

import { loadMemory, saveMemory, trimMemmory, type Message } from "./contex";

if (!process.env.GEMINI_API_KEY) {
  console.error("llm api key not load from env");
  process.exit(1);
}

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

export async function chatAgent(messages: Message[], prompt: string) {
  try {
    messages.push({ role: "user", content: prompt });
    const res = await client.chat.completions.create({
      model: "gemini-3.5-flash-lite",
      reasoning_effort: "minimal",
      messages: trimMemmory(messages),
    });
    const reply = res.choices[0]?.message.content;
    if (!reply) {
      return "no response for assistant";
    }
    messages.push({ role: "assistant", content: reply });
    await saveMemory(messages);

    return reply;
  } catch (err) {
    messages.pop();
  }
}
