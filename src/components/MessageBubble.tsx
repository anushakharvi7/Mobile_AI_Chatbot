import React from 'react';
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { AlertCircle, RotateCcw } from 'lucide-react-native';
import type { ChatMessage } from '../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: (messageId: string) => void;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export default function MessageBubble({ message, onRetry }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isPending = message.status === 'pending';
  const isError = message.status === 'error';

  return (
    <View
      style={[
        styles.row,
        isUser ? styles.rowUser : styles.rowAssistant,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isUser ? styles.bubbleUser : styles.bubbleAssistant,
          isError && styles.bubbleError,
        ]}
      >
        {isPending ? (
          <View style={styles.pendingRow}>
            <ActivityIndicator size="small" color="#94A3B8" />
            <Text style={styles.pendingText}>Assistant is typing…</Text>
          </View>
        ) : isError ? (
          <View>
            <View style={styles.errorRow}>
              <AlertCircle size={16} color="#EF4444" />
              <Text style={styles.errorText}>{message.text}</Text>
            </View>
            {onRetry && (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => onRetry(message.id)}
                accessibilityRole="button"
                accessibilityLabel="Retry sending message"
              >
                <RotateCcw size={14} color="#3B82F6" />
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <Text style={isUser ? styles.textUser : styles.textAssistant}>
            {message.text}
          </Text>
        )}

        {!isPending && (
          <Text style={[styles.timestamp, isUser ? styles.timestampUser : styles.timestampAssistant]}>
            {formatTime(message.createdAt)}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    marginVertical: 4,
    flexDirection: 'row',
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: {
    backgroundColor: '#3B82F6',
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 4,
  },
  bubbleError: {
    backgroundColor: '#2A1618',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  textUser: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 20,
  },
  textAssistant: {
    color: '#E2E8F0',
    fontSize: 15,
    lineHeight: 20,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pendingText: {
    color: '#94A3B8',
    fontSize: 14,
    fontStyle: 'italic',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 14,
    flexShrink: 1,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  retryText: {
    color: '#3B82F6',
    fontSize: 13,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
  },
  timestampUser: {
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'right',
  },
  timestampAssistant: {
    color: '#64748B',
  },
});
