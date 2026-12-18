import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Badge, Button, Chip, ScreenHeader } from '@/components/ui';
import type { Tournament } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export interface TournamentDetailsScreenProps {
  tournament?: Tournament;
  loading?: boolean;
  sportLabel?: (key: string) => string;
  onBack?: () => void;
  onJoin?: () => void;
}

function Row({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.metaRow}>
      <Ionicons name={icon} size={16} color={Colors.textBody} />
      <AppText variant="body" style={styles.metaText}>
        {text}
      </AppText>
    </View>
  );
}

export function TournamentDetailsScreen({
  tournament,
  loading,
  sportLabel = (k) => k,
  onBack,
  onJoin,
}: TournamentDetailsScreenProps) {
  const insets = useSafeAreaInsets();

  const joinable = tournament?.status === 'open' && !tournament.hasJoined;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Tournament" onBack={onBack} />

      {loading || !tournament ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[styles.scroll, { paddingBottom: 140 }]}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero card */}
            <View style={styles.card}>
              <View style={styles.titleRow}>
                <AppText variant="h2" style={styles.title}>
                  {tournament.title}
                </AppText>
                <Badge
                  label={tournament.status.toUpperCase()}
                  background={
                    tournament.status === 'open' ? 'rgba(25,190,34,0.15)' : Colors.surfaceVioletSoft
                  }
                  color={tournament.status === 'open' ? Colors.green : Colors.primary}
                />
              </View>
              <View style={styles.chips}>
                <Chip
                  label={sportLabel(tournament.sport)}
                  background={Colors.mint}
                  color={Colors.mintInk}
                />
                {tournament.format ? <Chip label={tournament.format} /> : null}
              </View>

              <Row icon="calendar-outline" text={formatWhen(tournament.startTime)} />
              <Row
                icon="location-outline"
                text={
                  tournament.venueAddress
                    ? `${tournament.venueName} — ${tournament.venueAddress}`
                    : tournament.venueName
                }
              />
              {tournament.organizerName ? (
                <Row icon="person-outline" text={`Organized by ${tournament.organizerName}`} />
              ) : null}
            </View>

            {/* Fee / prize / capacity */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <AppText variant="overline">ENTRY FEE</AppText>
                <AppText variant="label" color={Colors.heading}>
                  {tournament.entryFee > 0 ? `$${tournament.entryFee}` : 'Free'}
                </AppText>
              </View>
              <View style={styles.statCard}>
                <AppText variant="overline">PRIZE</AppText>
                <AppText variant="label" color={Colors.heading}>
                  {tournament.prizePool ?? '—'}
                </AppText>
              </View>
              <View style={styles.statCard}>
                <AppText variant="overline">JOINED</AppText>
                <AppText variant="label" color={Colors.heading}>
                  {tournament.joinedCount}/{tournament.capacity}
                </AppText>
              </View>
            </View>

            {/* About */}
            {tournament.description ? (
              <View style={styles.card}>
                <AppText variant="label" color={Colors.heading}>
                  About
                </AppText>
                <AppText variant="paragraph">{tournament.description}</AppText>
              </View>
            ) : null}

            {/* Requirements */}
            {tournament.requirements && tournament.requirements.length > 0 ? (
              <View style={styles.card}>
                <AppText variant="label" color={Colors.heading}>
                  Requirements
                </AppText>
                {tournament.requirements.map((r) => (
                  <View key={r} style={styles.metaRow}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={Colors.green} />
                    <AppText variant="body" style={styles.metaText}>
                      {r}
                    </AppText>
                  </View>
                ))}
              </View>
            ) : null}

            {tournament.rulebookUrl ? (
              <Button
                label="Open rulebook"
                variant="outline"
                onPress={() => tournament.rulebookUrl && Linking.openURL(tournament.rulebookUrl)}
              />
            ) : null}
          </ScrollView>

          <View style={[styles.joinBar, { paddingBottom: Math.max(insets.bottom, Spacing.base) }]}>
            <Button
              label={
                tournament.hasJoined
                  ? 'You are registered'
                  : tournament.status === 'open'
                    ? tournament.entryFee > 0
                      ? `Join — $${tournament.entryFee}`
                      : 'Join for free'
                    : tournament.status === 'full'
                      ? 'Tournament is full'
                      : tournament.status === 'finished'
                        ? 'Tournament finished'
                        : 'Registration closed'
              }
              disabled={!joinable}
              onPress={onJoin}
            />
          </View>
        </>
      )}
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
    gap: Spacing.base,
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  title: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  metaText: {
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
    gap: Spacing.xs,
    alignItems: 'center',
  },
  joinBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.screen,
  },
});
