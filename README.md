# Mock AI Chatbot (React Native + Expo + TypeScript)

A production-grade mobile chatbot UI built for evaluation purposes. It demonstrates
chat UX, async state handling, persistence, and error-handling patterns **without
requiring any external AI API key** (no OpenAI, no Gemini, no network calls).

## ⚠️ Evaluation Notice — Mock AI Engine

This build intentionally ships with a **local mock AI service**
(`src/services/aiService.ts`) instead of a real LLM integration. It simulates:

- Realistic network latency (~1.5s delay via `setTimeout`)
- Varied, context-aware canned responses (question detection, greetings, echoes,
  generic helpful replies)
- A "typing…" indicator while the mock response is in flight
- A configurable random/toggleable failure mode to exercise the error + retry UI

This design lets a reviewer run the full app immediately with `expo start` and see
every chat state (loading, success, error, retry, persistence) with zero setup or
secrets. Swapping in a real provider later only requires replacing the internals of
`aiService.ts` — the rest of the app (UI, storage, types) is provider-agnostic.

## Features

- 💬 FlatList-based chat stream with distinct user/assistant bubbles
- ⬇️ Auto-scroll to the latest message
- ⌨️ Multiline text input with send button, disabled while a response is pending
- 🤖 Mock AI service with simulated delay, typing indicator, and error/retry flow
- 💾 Chat history persisted locally via `@react-native-async-storage/async-storage`
- 🧱 Clean, modular architecture (`types` / `services` / `components` / `screens`)
- 🟦 Fully typed with TypeScript, strict mode enabled

## Project Structure

```
mock-ai-chatbot/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
└── src/
    ├── types/
    │   └── chat.ts
    ├── services/
    │   ├── storageService.ts
    │   └── aiService.ts
    └── components/
        ├── MessageBubble.tsx
        ├── ChatInput.tsx
        └── Header.tsx
```

## Getting Started

```bash
npm install
npx expo start
```

Then open the app in Expo Go (scan the QR code), an iOS Simulator, or an Android
Emulator.

## Testing the Error State

Open `src/services/aiService.ts` and either:
- Wait it out — the mock service randomly fails ~15% of the time by default, or
- Set `FORCE_ERROR = true` at the top of the file to force every request to fail

The chat UI will show an inline error bubble with a **Retry** action.

## Replacing the Mock with a Real AI Provider

`aiService.ts` exports a single async function, `getAIResponse(message: string): Promise<string>`.
To integrate a real backend later, keep that exact signature and replace the
implementation with a real API call — no other file needs to change.
