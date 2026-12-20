# AI Chat Agent (Gemini + OpenAI SDK + Express + React)

A full-stack conversational AI chat agent built with **React**, **Express**, and **TypeScript**. It uses the **OpenAI SDK** configured with the **Google Gemini API** (via Gemini's OpenAI-compatible endpoint) and maintains **context memory** so the assistant remembers earlier turns in the conversation.

---

## Features

- **Context-Aware Conversations:** Stores and trims conversation history so the agent remembers prior context across messages.
- **OpenAI SDK + Gemini Integration:** Uses the standard `openai` client pointed at Gemini's OpenAI-compatible base URL.
- **Full-Stack Architecture:** Decoupled Express REST API backend and React frontend.
- **Clean Developer Setup:** Easily configurable via environment variables.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **AI & SDK:** [OpenAI Node SDK](https://github.com), [Google Gemini API](https://google.dev)

---
