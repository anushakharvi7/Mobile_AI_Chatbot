import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Trash2, Bot } from 'lucide-react-native';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onClearChat?: () => void;
}

export default function Header({
  title = 'Mock AI Assistant',
  subtitle = 'Offline evaluation build',
  onClearChat,
}: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Bot size={20} color="#3B82F6" />
        </View>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>

      {onClearChat && (
        <TouchableOpacity
          onPress={onClearChat}
          style={styles.clearButton}
          accessibilityRole="button"
          accessibilityLabel="Clear chat history"
        >
          <Trash2 size={18} color="#94A3B8" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#F1F5F9',
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 1,
  },
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
