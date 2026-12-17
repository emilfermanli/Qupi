import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Avatar } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import type { Story } from './StoriesStrip';

const ITEM_DURATION_MS = 5000;

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export interface StoryViewerProps {
  stories: Story[];
  /** Index into `stories` to start from; null hides the viewer. */
  initialIndex: number | null;
  onClose?: () => void;
}

/** Full-screen Instagram-style story player: progress bars, auto-advance,
 *  tap left/right to navigate. */
export function StoryViewer({ stories, initialIndex, onClose }: StoryViewerProps) {
  const [storyIdx, setStoryIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  // Held in state (not a ref) so reading it during render is compiler-safe.
  const [progress] = useState(() => new Animated.Value(0));

  const visible = initialIndex !== null;

  // Jump to the newly opened story (state adjustment during render, per React docs).
  const [lastInitial, setLastInitial] = useState<number | null>(null);
  if (initialIndex !== lastInitial) {
    setLastInitial(initialIndex);
    if (initialIndex !== null) {
      setStoryIdx(initialIndex);
      setItemIdx(0);
    }
  }

  const story = stories[storyIdx];
  const item = story?.items[itemIdx];

  const goNext = useCallback(() => {
    const current = stories[storyIdx];
    if (!current) return;
    if (itemIdx < current.items.length - 1) {
      setItemIdx((i) => i + 1);
    } else if (storyIdx < stories.length - 1) {
      setStoryIdx((s) => s + 1);
      setItemIdx(0);
    } else {
      onClose?.();
    }
  }, [stories, storyIdx, itemIdx, onClose]);

  const goPrev = useCallback(() => {
    if (itemIdx > 0) {
      setItemIdx((i) => i - 1);
    } else if (storyIdx > 0) {
      const prev = stories[storyIdx - 1];
      setStoryIdx((s) => s - 1);
      setItemIdx(Math.max(prev.items.length - 1, 0));
    }
  }, [stories, storyIdx, itemIdx]);

  // Restart the progress animation whenever the visible item changes.
  useEffect(() => {
    if (!visible || !item) return;
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: ITEM_DURATION_MS,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (finished) goNext();
    });
    return () => anim.stop();
  }, [visible, storyIdx, itemIdx, item, progress, goNext]);

  if (!story || !item) return null;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
        {/* Scrim so the header stays readable on bright images. */}
        <View style={styles.scrim} pointerEvents="none" />

        {/* Tap zones */}
        <Pressable style={styles.zoneLeft} onPress={goPrev} accessibilityLabel="Previous story" />
        <Pressable style={styles.zoneRight} onPress={goNext} accessibilityLabel="Next story" />

        <SafeAreaView edges={['top']} style={styles.chrome} pointerEvents="box-none">
          {/* Progress bars */}
          <View style={styles.bars}>
            {story.items.map((it, i) => (
              <View key={it.id} style={styles.barTrack}>
                {i < itemIdx ? (
                  <View style={styles.barDone} />
                ) : i === itemIdx ? (
                  <Animated.View
                    style={[
                      styles.barDone,
                      {
                        width: progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        }),
                      },
                    ]}
                  />
                ) : null}
              </View>
            ))}
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Avatar size={34} source={story.user.avatar} ring={Colors.white} />
              <AppText variant="bodyStrong" color={Colors.white}>
                {story.user.name}
              </AppText>
              <AppText variant="caption" color="rgba(255,255,255,0.75)">
                {timeAgo(item.postedAt)}
              </AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={8} accessibilityLabel="Close" style={styles.close}>
              <Ionicons name="close" size={26} color={Colors.white} />
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  zoneLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '35%',
  },
  zoneRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '65%',
  },
  chrome: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  bars: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  barTrack: {
    flex: 1,
    height: 3,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
  },
  barDone: {
    height: '100%',
    width: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  close: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
