import { Ionicons } from '@expo/vector-icons';
import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/theme';

import { AppText } from './AppText';

export interface ScreenHeaderProps {
  /** Centered h2 title (detail/list screens). */
  title?: string;
  /** Show the italic "Qupi" wordmark next to the back button instead of a title (form/flow screens). */
  wordmark?: boolean;
  /** Left chevron-back. */
  onBack?: () => void;
  /** Modal variant: X on the right. Use instead of `onBack`, not with it. */
  onClose?: () => void;
  /** Custom left content — replaces the back button (e.g. a badge + labels). */
  left?: ReactNode;
  /** Right slot (avatar, action icons). Defaults to a spacer that keeps the title centered. */
  right?: ReactNode;
}

/**
 * The app-wide inner-screen header. One place for the standards:
 * 24px chevron in a 40×40 hit area, 56px row, Spacing.lg gutters,
 * true-centered h2 title (equal-width side slots), top safe area included.
 */
export const ScreenHeader = memo(function ScreenHeader({
  title,
  wordmark = false,
  onBack,
  onClose,
  left,
  right,
}: ScreenHeaderProps) {
  const leftNode =
    left ??
    (onBack ? (
      <Pressable
        onPress={onBack}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={styles.iconButton}
      >
        <Ionicons name="chevron-back" size={24} color={Colors.primary} />
      </Pressable>
    ) : null);

  const rightNode =
    right ??
    (onClose ? (
      <Pressable
        onPress={onClose}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Close"
        style={styles.iconButton}
      >
        <Ionicons name="close" size={24} color={Colors.textBody} />
      </Pressable>
    ) : null);

  return (
    <SafeAreaView edges={['top']}>
      <View style={styles.bar}>
        {/* Equal-width side slots keep the centered title optically true. */}
        <View style={styles.side}>
          {leftNode}
          {wordmark && (
            <AppText variant="logo" style={styles.wordmark}>
              Qupi
            </AppText>
          )}
        </View>

        {!wordmark && title ? (
          <AppText variant="h2" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
        ) : (
          <View style={styles.flexSpacer} />
        )}

        <View style={[styles.side, styles.sideRight]}>{rightNode}</View>
      </View>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  side: {
    minWidth: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sideRight: {
    justifyContent: 'flex-end',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    paddingHorizontal: Spacing.xs,
  },
  flexSpacer: { flex: 1 },
  wordmark: { fontStyle: 'italic' },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
