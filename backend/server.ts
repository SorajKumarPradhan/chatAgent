import express from "express";
import { loadMemory } from "./contex";
import { chatAgent } from "./agent";
import cors from "cors";
const app = express();

const messages = await loadMemory();
type Body = {
  prompt: string;
};
app.use(cors());
app.use(express.json());
app.get("/api/chat/history", (req, res) => {
  if (messages.length > 1) {
    res.json({
      history: messages,
    });
  } else {
    res.status(404).json({
      msg: "No chat history found!",
    });
  }
});

app.post("/api/chat", async (req, res) => {
  const data: Body = req.body;
  if (!data.prompt) {
    res.json({
      msg: "prompt is empty!",
    });
  }
  const reply = await chatAgent(messages, data.prompt);
  res.json({
    assistantMsg: reply,
  });
});

app.listen(3000, () => {
  console.log("server start on port 3000");
});
