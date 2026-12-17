import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface TournamentEvent {
  id: string;
  sport: string;
  sportBg: string;
  sportColor: string;
  title: string;
  location: string;
  date: string;
  price: string;
  prize: string;
  joined: string;
  full?: boolean;
  trending?: boolean;
}

export interface TournamentEventCardProps {
  event: TournamentEvent;
  onJoin?: () => void;
}

/** Tournament listing card with sport badge, meta grid and join CTA. */
export const TournamentEventCard = memo(function TournamentEventCard({
  event,
  onJoin,
}: TournamentEventCardProps) {
  return (
    <View style={styles.card}>
      {/* Media + badges */}
      <View style={styles.media}>
        <Image source={undefined} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: event.sportBg }]}>
            <AppText variant="badge" color={event.sportColor}>
              {event.sport}
            </AppText>
          </View>
          {event.trending && (
            <View style={[styles.badge, styles.trending]}>
              <Ionicons name="flame" size={12} color={Colors.primary} />
              <AppText variant="badge" color={Colors.primary}>
                Trending
              </AppText>
            </View>
          )}
        </View>
      </View>

      <View style={styles.body}>
        <AppText variant="h2">{event.title}</AppText>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={15} color={Colors.textBody} />
          <AppText variant="body">{event.location}</AppText>
        </View>

        {/* Info grid */}
        <View style={styles.grid}>
          <View style={styles.gridCol}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={15} color={Colors.textBody} />
              <AppText variant="body">{event.date}</AppText>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="trophy-outline" size={15} color={Colors.textBody} />
              <AppText variant="body">{event.prize}</AppText>
            </View>
          </View>
          <View style={styles.gridRight}>
            <AppText variant="bodyStrong" color={Colors.primary}>
              {event.price}
            </AppText>
            <View style={styles.joined}>
              <AppText variant="badge" color={Colors.white}>
                {event.joined}
              </AppText>
            </View>
          </View>
        </View>

        {event.full ? (
          <View style={styles.closed}>
            <AppText variant="button" color={Colors.textBody}>
              Registration Closed
            </AppText>
          </View>
        ) : (
          <Button label="Join Now" onPress={onJoin} />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    overflow: 'hidden',
  },
  media: {
    height: 120,
    backgroundColor: Colors.surfaceViolet,
    justifyContent: 'flex-start',
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.base,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  trending: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  body: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.base,
  },
  gridCol: {
    flex: 1,
    gap: Spacing.sm,
  },
  gridRight: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  joined: {
    borderRadius: 6,
    backgroundColor: Colors.green,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  closed: {
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceViolet,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
