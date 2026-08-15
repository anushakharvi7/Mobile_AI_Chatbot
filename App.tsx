import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import type { ChatMessage } from './src/types/chat';
import { getAIResponse } from './src/services/aiService';
import { loadMessages, saveMessages, clearMessages } from './src/services/storageService';
import MessageBubble from './src/components/MessageBubble';
import ChatInput from './src/components/ChatInput';
import Header from './src/components/Header';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-message',
  role: 'assistant',
  text: "Hi! I'm a mock AI assistant built for this evaluation — no API key required. Send me a message to try it out.",
  createdAt: Date.now(),
  status: 'sent',
};

function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  // Load persisted history on mount.
  useEffect(() => {
    (async () => {
      const stored = await loadMessages();
      setMessages(stored.length > 0 ? stored : [WELCOME_MESSAGE]);
      setIsReady(true);
    })();
  }, []);

  // Persist history whenever it changes (after initial load).
  useEffect(() => {
    if (!isReady) return;
    // Don't persist transient "pending" assistant messages.
    const persistable = messages.filter((m) => m.status !== 'pending');
    saveMessages(persistable);
  }, [messages, isReady]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const requestAssistantReply = useCallback(async (forUserText: string, pendingId: string) => {
    try {
      const replyText = await getAIResponse(forUserText);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === pendingId
            ? { ...m, text: replyText, status: 'sent' as const }
            : m
        )
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === pendingId
            ? { ...m, text: message, status: 'error' as const }
            : m
        )
      );
    } finally {
      setIsSending(false);
      scrollToBottom();
    }
  }, [scrollToBottom]);

  const handleSend = useCallback((text: string) => {
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      text,
      createdAt: Date.now(),
      status: 'sent',
    };

    const pendingId = generateId();
    const pendingMessage: ChatMessage = {
      id: pendingId,
      role: 'assistant',
      text: '',
      createdAt: Date.now(),
      status: 'pending',
    };

    setMessages((prev) => [...prev, userMessage, pendingMessage]);
    setIsSending(true);
    scrollToBottom();

    requestAssistantReply(text, pendingId);
  }, [requestAssistantReply, scrollToBottom]);

  const handleRetry = useCallback((messageId: string) => {
    // Find the user message immediately preceding the failed assistant message.
    const index = messages.findIndex((m) => m.id === messageId);
    if (index <= 0) return;

    const precedingUserMessage = [...messages.slice(0, index)]
      .reverse()
      .find((m) => m.role === 'user');

    if (!precedingUserMessage) return;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, status: 'pending' as const, text: '' } : m
      )
    );
    setIsSending(true);
    requestAssistantReply(precedingUserMessage.text, messageId);
  }, [messages, requestAssistantReply]);

  const handleClearChat = useCallback(() => {
    Alert.alert(
      'Clear chat history?',
      'This will remove all messages from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearMessages();
            setMessages([WELCOME_MESSAGE]);
          },
        },
      ]
    );
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <Header onClearChat={handleClearChat} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble message={item} onRetry={handleRetry} />
          )}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={scrollToBottom}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.inputWrapper}>
          <ChatInput onSend={handleSend} disabled={isSending} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ChatApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  flex: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexGrow: 1,
  },
  inputWrapper: {
    backgroundColor: '#0F172A',
  },
});
