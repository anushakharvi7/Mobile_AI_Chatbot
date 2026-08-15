/**
 * Local mock AI service.
 *
 * This intentionally contains NO external network calls and requires NO API
 * key. It exists so the chat UI, loading states, persistence, and error
 * handling can be fully evaluated offline. The public signature
 * (`getAIResponse`) mirrors what a real provider integration would look
 * like, so swapping this out later doesn't require changing any other file.
 */

/** Simulated network latency in milliseconds. */
const RESPONSE_DELAY_MS = 1500;

/**
 * Set this to `true` to force every request to fail, for demoing the
 * error + retry UI deterministically during evaluation.
 */
export let FORCE_ERROR = false;

/** Probability (0–1) that a request randomly fails even when FORCE_ERROR is off. */
const RANDOM_FAILURE_RATE = 0.15;

export function setForceError(value: boolean): void {
  FORCE_ERROR = value;
}

class AIServiceError extends Error {
  constructor(message = 'The assistant failed to respond. Please try again.') {
    super(message);
    this.name = 'AIServiceError';
  }
}

const GREETINGS = ['hi', 'hello', 'hey', 'yo', 'sup', 'good morning', 'good evening'];

const GENERIC_RESPONSES = [
  "That's an interesting point — tell me a bit more about what you're trying to achieve.",
  "Got it. Here's how I'd think about that: break it into smaller steps and tackle the riskiest one first.",
  "I hear you. Let's work through it together — what's the very next thing blocking you?",
  "Makes sense. One approach: start simple, get something working end-to-end, then iterate.",
  "Noted! If it helps, I can outline a few options and you can pick the one that fits best.",
];

const QUESTION_RESPONSES = [
  "Good question. Based on what you've shared, the short answer is: it depends on your constraints, but starting with the simplest viable approach usually pays off.",
  "Great question — I'd say yes, with a caveat: make sure you validate the assumption first before committing to it.",
  "That's worth digging into. My take: focus on the core requirement first, then layer in the edge cases.",
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function isGreeting(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  return GREETINGS.some((g) => normalized === g || normalized.startsWith(`${g} `));
}

function isQuestion(text: string): boolean {
  return text.trim().endsWith('?');
}

/**
 * Generates a mock reply based on lightweight heuristics on the input text,
 * so responses feel varied and contextually plausible rather than static.
 */
function generateMockReply(userText: string): string {
  const trimmed = userText.trim();

  if (trimmed.length === 0) {
    return "I didn't quite catch that — could you say it again?";
  }

  if (isGreeting(trimmed)) {
    return "Hey there! 👋 I'm your Mobile AI Chatbot — ask me anything, or just chat.";
  }

  if (isQuestion(trimmed)) {
    return pickRandom(QUESTION_RESPONSES);
  }

  if (trimmed.length < 12) {
    return `Just to reflect that back: "${trimmed}" — got it. What would you like to do next?`;
  }

  return pickRandom(GENERIC_RESPONSES);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Simulates sending `userText` to an AI backend and receiving a reply.
 * Resolves with the assistant's reply text, or rejects with an AIServiceError
 * when the simulated request "fails" (either forced or random).
 */
export async function getAIResponse(userText: string): Promise<string> {
  await delay(RESPONSE_DELAY_MS);

  const shouldFail = FORCE_ERROR || Math.random() < RANDOM_FAILURE_RATE;

  if (shouldFail) {
    throw new AIServiceError();
  }

  return generateMockReply(userText);
}
