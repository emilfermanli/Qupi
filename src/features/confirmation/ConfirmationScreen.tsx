import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { Confetti } from './components/Confetti';
import { EventCard, type EventInfo } from './components/EventCard';
import { SocialContextCard } from './components/SocialContextCard';
import { SuccessBadge } from './components/SuccessBadge';

export interface ConfirmationScreenProps {
  tag?: string;
  title?: string;
  info?: EventInfo[];
  total?: string;
  onHome?: () => void;
  onShare?: () => void;
  onAddToCalendar?: () => void;
}

export function ConfirmationScreen({
  tag = 'Booking',
  title = '',
  info = [],
  total = '',
  onHome,
  onShare,
  onAddToCalendar,
}: ConfirmationScreenProps) {
  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <Confetti />

      <SafeAreaView style={styles.flex} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Success hero */}
          <View style={styles.hero}>
            <SuccessBadge />
            <AppText variant="h1" color={Colors.coral} style={styles.center}>
              Booking Success!
            </AppText>
            <AppText variant="lead" style={styles.center}>
              You&apos;re all set for the main event. Get ready to cheer!
            </AppText>
          </View>

          {/* Ticket */}
          <EventCard tag={tag} title={title} info={info} total={total} />

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              label="Share with Friends"
              onPress={onShare}
              icon={<Ionicons name="share-social" size={18} color={Colors.white} />}
            />
            <Button
              label="Add to Calendar"
              variant="outline"
              onPress={onAddToCalendar}
              icon={<Ionicons name="calendar-outline" size={18} color={Colors.primary} />}
            />
          </View>

          {/* Social proof */}
          <SocialContextCard
            avatars={[undefined, undefined]}
            extra={12}
            leadName="Leo"
            othersCount={12}
          />

          {/* Back to home */}
          <Pressable onPress={onHome} hitSlop={8} style={styles.homeLink}>
            <Ionicons name="arrow-back" size={16} color={Colors.primary} />
            <AppText variant="label" color={Colors.primary}>
              Back to Home
            </AppText>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  actions: {
    gap: Spacing.md,
  },
  homeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.base,
  },
});
