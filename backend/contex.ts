import OpenAI from "openai";
import { readFile, writeFile, rename } from "node:fs/promises";
export type Message = OpenAI.Chat.ChatCompletionMessageParam;

const SESSION_FILE = "session.json";
const MAX_HISTORY = 20;
const SYSTEM_MESSAGE: Message = {
  role: "system",
  content:
    "you are helpfull assistant.you talk with user very politely also send clean text not any /n ",
};

export async function loadMemory(): Promise<Message[]> {
  try {
    const data = JSON.parse(await readFile(SESSION_FILE, "utf-8"));
    return Array.isArray(data) && data.length > 0 ? data : [SYSTEM_MESSAGE];
  } catch {
    return [SYSTEM_MESSAGE];
  }
}

export async function saveMemory(messages: Message[]) {
  const tempoFile = `${SESSION_FILE}.tmp`;
  await writeFile(tempoFile, JSON.stringify(messages, null, 2));
  await rename(tempoFile, SESSION_FILE);
}

export function trimMemmory(messages: Message[]): Message[] {
  if (messages.length + 1 < MAX_HISTORY) return messages;
  const systemMessage = messages[0];
  if (systemMessage) {
    return [systemMessage, ...messages.slice(-MAX_HISTORY)];
  } else {
    return messages;
  }
}
