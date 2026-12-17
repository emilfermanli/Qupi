import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Avatar, ScreenHeader } from '@/components/ui';
import type { Comment, Post } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export interface PostDetailsScreenProps {
  post?: Post;
  comments?: Comment[];
  loading?: boolean;
  sending?: boolean;
  onBack?: () => void;
  onLike?: () => void;
  onSendComment?: (text: string) => void;
}

export function PostDetailsScreen({
  post,
  comments = [],
  loading,
  sending,
  onBack,
  onLike,
  onSendComment,
}: PostDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');

  const handleSend = () => {
    const text = draft.trim();
    if (!text || sending) return;
    onSendComment?.(text);
    setDraft('');
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Post" onBack={onBack} />

      {loading || !post ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Post card */}
            <View style={styles.card}>
              <View style={styles.authorRow}>
                <Avatar size={40} ring={Colors.primary} />
                <View style={styles.authorInfo}>
                  <AppText variant="label" color={Colors.heading}>
                    {post.authorName}
                  </AppText>
                  <AppText variant="caption">{timeAgo(post.createdAt)}</AppText>
                </View>
              </View>

              {post.title ? (
                <AppText variant="h2" style={styles.postTitle}>
                  {post.title}
                </AppText>
              ) : null}
              <AppText variant="paragraph">{post.text}</AppText>

              <View style={styles.actionsRow}>
                <Pressable onPress={onLike} hitSlop={8} style={styles.actionBtn}>
                  <Ionicons
                    name={post.likedByMe ? 'heart' : 'heart-outline'}
                    size={20}
                    color={post.likedByMe ? Colors.danger : Colors.textBody}
                  />
                  <AppText variant="caption">{post.likeCount}</AppText>
                </Pressable>
                <View style={styles.actionBtn}>
                  <Ionicons name="chatbubble-outline" size={18} color={Colors.textBody} />
                  <AppText variant="caption">{post.commentCount}</AppText>
                </View>
              </View>
            </View>

            {/* Comments */}
            <AppText variant="label" color={Colors.heading}>
              Comments
            </AppText>
            {comments.length === 0 ? (
              <AppText variant="caption">No comments yet — start the conversation.</AppText>
            ) : (
              comments.map((c) => (
                <View key={c.id} style={styles.commentRow}>
                  <Avatar size={32} />
                  <View style={styles.commentBubble}>
                    <View style={styles.commentHead}>
                      <AppText variant="label" color={Colors.heading}>
                        {c.authorName}
                      </AppText>
                      <AppText variant="overline" color={Colors.textPlaceholder}>
                        {timeAgo(c.createdAt)}
                      </AppText>
                    </View>
                    <AppText variant="body">{c.text}</AppText>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          {/* Composer */}
          <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Write a comment…"
              placeholderTextColor={Colors.textPlaceholder}
              style={styles.input}
              multiline
            />
            <Pressable
              onPress={handleSend}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Send comment"
              style={[styles.sendBtn, (!draft.trim() || sending) && styles.sendBtnDisabled]}
            >
              <Ionicons name="arrow-up" size={18} color={Colors.white} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screen,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
    paddingBottom: Spacing.xl,
  },
  stateWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  authorInfo: {
    gap: 2,
  },
  postTitle: {
    marginTop: Spacing.xs,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
    marginTop: Spacing.xs,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  commentRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  commentBubble: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  commentHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.screen,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: Colors.inputBg,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: 15,
    color: Colors.heading,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
