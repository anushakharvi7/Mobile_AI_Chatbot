import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ChatMessage, PersistedChatState } from '../types/chat';

const STORAGE_KEY = '@mock_ai_chatbot/chat_history';
const SCHEMA_VERSION = 1;

/**
 * Persists the full chat history to AsyncStorage.
 * Fails silently to console — a persistence failure should never crash the chat UI.
 */
export async function saveMessages(messages: ChatMessage[]): Promise<void> {
  try {
    const payload: PersistedChatState = {
      version: SCHEMA_VERSION,
      messages,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn('[storageService] Failed to save chat history:', error);
  }
}

/**
 * Loads chat history from AsyncStorage. Returns an empty array if nothing
 * is stored yet, or if the stored payload is malformed/unreadable.
 */
export async function loadMessages(): Promise<ChatMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as PersistedChatState;

    if (!parsed || !Array.isArray(parsed.messages)) {
      return [];
    }

    return parsed.messages;
  } catch (error) {
    console.warn('[storageService] Failed to load chat history:', error);
    return [];
  }
}

/**
 * Clears all persisted chat history. Useful for a "Reset Chat" action.
 */
export async function clearMessages(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('[storageService] Failed to clear chat history:', error);
  }
}
