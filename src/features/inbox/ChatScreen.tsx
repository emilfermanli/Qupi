import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, ScreenHeader } from '@/components/ui';
import type { Message } from '@/lib/api';
import { Colors, Radius, Spacing, Typography } from '@/theme';

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export interface ChatScreenProps {
  title?: string;
  messages?: Message[];
  sending?: boolean;
  onBack?: () => void;
  onSend?: (body: string) => void;
}

export function ChatScreen({
  title = 'Conversation',
  messages = [],
  sending = false,
  onBack,
  onSend,
}: ChatScreenProps) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  // Keep the latest message in view as the thread grows.
  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(t);
  }, [messages.length]);

  const send = () => {
    const body = draft.trim();
    if (!body || sending) return;
    setDraft('');
    onSend?.(body);
  };

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title={title} onBack={onBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {messages.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="chatbubble-ellipses-outline" size={40} color={Colors.divider} />
              <AppText variant="body" style={styles.emptyText}>
                Say hello 👋
              </AppText>
            </View>
          ) : (
            messages.map((msg) => (
              <View
                key={msg.id}
                style={[styles.bubbleRow, msg.mine ? styles.rowMine : styles.rowTheirs]}
              >
                <View style={[styles.bubble, msg.mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                  <AppText variant="body" color={msg.mine ? Colors.white : undefined}>
                    {msg.body}
                  </AppText>
                  <AppText
                    variant="caption"
                    color={msg.mine ? 'rgba(255,255,255,0.7)' : undefined}
                    style={styles.time}
                  >
                    {timeLabel(msg.createdAt)}
                  </AppText>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        <SafeAreaView edges={['bottom']}>
          <View style={styles.composer}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor={Colors.textPlaceholder}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={send}
              returnKeyType="send"
              multiline
            />
            <Pressable
              onPress={send}
              disabled={!draft.trim() || sending}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              style={[styles.sendButton, (!draft.trim() || sending) && styles.sendDisabled]}
            >
              <Ionicons name="arrow-up" size={20} color={Colors.white} />
            </Pressable>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.base,
    gap: Spacing.sm,
  },
  bubbleRow: {
    flexDirection: 'row',
  },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    borderRadius: Radius.card,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: 2,
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 6,
  },
  bubbleTheirs: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderBottomLeftRadius: 6,
  },
  time: {
    alignSelf: 'flex-end',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  input: {
    flex: 1,
    ...Typography.input,
    maxHeight: 120,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceVioletSoft,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  sendDisabled: {
    opacity: 0.4,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.base,
  },
  emptyText: { textAlign: 'center' },
});
