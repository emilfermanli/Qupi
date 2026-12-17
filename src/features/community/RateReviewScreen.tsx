import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, FilterChip, ScreenHeader, TextArea } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

const TAGS = ['Clean', 'Good lighting', 'Friendly staff', 'Easy booking', 'Great flooring', 'Parking'];

export interface RateReviewScreenProps {
  venueName?: string;
  submitting?: boolean;
  onBack?: () => void;
  onSubmit?: (review: { rating: number; tags: string[]; text: string }) => void;
}

export function RateReviewScreen({
  venueName = '',
  submitting,
  onBack,
  onSubmit,
}: RateReviewScreenProps) {
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<Set<string>>(new Set());
  const [text, setText] = useState('');

  const toggleTag = (tag: string) =>
    setTags((prev) => {
      const next = new Set(prev);
      next.has(tag) ? next.delete(tag) : next.add(tag);
      return next;
    });

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Rate & Review" onBack={onBack} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <AppText variant="label" color={Colors.heading} style={styles.center}>
            How was {venueName || 'your visit'}?
          </AppText>

          {/* Stars */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} onPress={() => setRating(star)} hitSlop={6}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={36}
                  color={star <= rating ? '#F5A623' : Colors.textPlaceholder}
                />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <AppText variant="label" color={Colors.heading}>
            What stood out?
          </AppText>
          <View style={styles.chips}>
            {TAGS.map((tag) => (
              <FilterChip
                key={tag}
                label={tag}
                selected={tags.has(tag)}
                onPress={() => toggleTag(tag)}
              />
            ))}
          </View>
        </View>

        {/* Written feedback */}
        <TextArea
          label="Your review"
          placeholder="Share details about the courts, staff, facilities…"
          value={text}
          onChangeText={setText}
        />

        <Button
          label="Submit review"
          loading={submitting}
          disabled={rating === 0}
          onPress={() => onSubmit?.({ rating, tags: [...tags], text: text.trim() })}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screen,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  center: {
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  section: {
    gap: Spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
