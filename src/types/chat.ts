/**
 * Core chat domain types shared across services, components, and screens.
 */

export type MessageRole = 'user' | 'assistant';

export type MessageStatus = 'sent' | 'pending' | 'error';

export interface ChatMessage {
  /** Unique, stable identifier (UUID-like string). */
  id: string;
  /** Who authored the message. */
  role: MessageRole;
  /** Raw text content of the message. */
  text: string;
  /** Unix timestamp (ms) for ordering and display. */
  createdAt: number;
  /** Lifecycle status, primarily relevant for assistant messages. */
  status: MessageStatus;
}

/**
 * Shape persisted to AsyncStorage. Kept separate from ChatMessage in case
 * the persisted schema needs to evolve independently of the in-memory type.
 */
export interface PersistedChatState {
  version: number;
  messages: ChatMessage[];
}
