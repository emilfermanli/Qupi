import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Avatar } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface StoryItem {
  id: string;
  /** Full-screen story image. */
  image: string;
  postedAt: string;
}

export interface Story {
  id: string;
  user: { name: string; avatar?: string };
  items: StoryItem[];
  viewed?: boolean;
}

export interface StoriesStripProps {
  stories: Story[];
  onOpenStory?: (index: number) => void;
}

/** Instagram-style horizontal story circles with a gradient ring for unseen. */
export const StoriesStrip = memo(function StoriesStrip({ stories, onOpenStory }: StoriesStripProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {stories.map((story, index) => (
        <Pressable
          key={story.id}
          onPress={() => onOpenStory?.(index)}
          accessibilityRole="button"
          accessibilityLabel={`${story.user.name} story`}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        >
          {story.viewed ? (
            <View style={[styles.ringBase, styles.ringViewed]}>
              <Avatar size={58} source={story.user.avatar} />
            </View>
          ) : (
            <LinearGradient
              colors={[Colors.coral, Colors.primary, Colors.mint]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ringBase}
            >
              <View style={styles.ringGap}>
                <Avatar size={58} source={story.user.avatar} />
              </View>
            </LinearGradient>
          )}
          <AppText variant="caption" numberOfLines={1} style={styles.name}>
            {story.user.name}
          </AppText>
        </Pressable>
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  item: {
    alignItems: 'center',
    gap: Spacing.xs,
    width: 68,
  },
  ringBase: {
    width: 68,
    height: 68,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringGap: {
    width: 62,
    height: 62,
    borderRadius: Radius.pill,
    backgroundColor: Colors.screen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringViewed: {
    borderWidth: 2,
    borderColor: Colors.divider,
  },
  name: {
    maxWidth: 68,
    textAlign: 'center',
  },
  pressed: { opacity: 0.7 },
});
