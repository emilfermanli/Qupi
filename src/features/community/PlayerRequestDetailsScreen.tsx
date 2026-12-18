import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Avatar, AvatarStack, Badge, Button, Checkbox, Chip, ScreenHeader } from '@/components/ui';
import type { PlayerRequest } from '@/lib/api';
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

export interface PlayerRequestDetailsScreenProps {
  request?: PlayerRequest;
  loading?: boolean;
  joining?: boolean;
  sportLabel?: (key: string) => string;
  onBack?: () => void;
  onJoin?: () => void;
}

export function PlayerRequestDetailsScreen({
  request,
  loading,
  joining,
  sportLabel = (k) => k,
  onBack,
  onJoin,
}: PlayerRequestDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [rulesAccepted, setRulesAccepted] = useState(false);

  const spotsLeft = request ? request.playersNeeded - request.playersJoined : 0;
  // Prefer the server's verdict (`viewer.canJoin`); fall back to status for list-shaped data.
  const joinable =
    !!request &&
    !request.hasJoined &&
    !request.isOrganizer &&
    (request.canJoin ?? request.status === 'open') &&
    request.status === 'open';

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Game Details" onBack={onBack} />

      {loading || !request ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[styles.scroll, { paddingBottom: 140 }]}
            showsVerticalScrollIndicator={false}
          >
            {/* Organizer */}
            <View style={styles.card}>
              <View style={styles.organizerRow}>
                <Avatar size={48} ring={Colors.primary} />
                <View style={styles.organizerInfo}>
                  <AppText variant="label" color={Colors.heading}>
                    {request.organizer.name}
                  </AppText>
                  <AppText variant="caption">Organizer</AppText>
                </View>
                <Badge
                  label={request.status === 'open' ? `${spotsLeft} SPOTS LEFT` : request.status.toUpperCase()}
                  background={request.status === 'open' ? 'rgba(25,190,34,0.15)' : Colors.surfaceVioletSoft}
                  color={request.status === 'open' ? Colors.green : Colors.primary}
                />
              </View>

              <View style={styles.chips}>
                <Chip label={sportLabel(request.sport)} background={Colors.mint} color={Colors.mintInk} />
                {request.skillLevel ? (
                  <Chip label={request.skillLevel.toUpperCase()} />
                ) : null}
                {request.position ? <Chip label={request.position} /> : null}
              </View>
            </View>

            {/* When & where */}
            <View style={styles.card}>
              <View style={styles.metaRow}>
                <Ionicons name="calendar-outline" size={16} color={Colors.textBody} />
                <AppText variant="body">{formatWhen(request.startTime)}</AppText>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={16} color={Colors.textBody} />
                <AppText variant="body">
                  {request.venueName}
                  {request.venueAddress ? ` — ${request.venueAddress}` : ''}
                </AppText>
              </View>
              {request.pricePerPerson != null ? (
                <View style={styles.metaRow}>
                  <Ionicons name="cash-outline" size={16} color={Colors.textBody} />
                  <AppText variant="body">${request.pricePerPerson} per person</AppText>
                </View>
              ) : null}
            </View>

            {/* Description */}
            {request.description ? (
              <View style={styles.card}>
                <AppText variant="label" color={Colors.heading}>
                  About this game
                </AppText>
                <AppText variant="paragraph">{request.description}</AppText>
              </View>
            ) : null}

            {/* Participants */}
            <View style={styles.card}>
              <AppText variant="label" color={Colors.heading}>
                Players joined ({request.playersJoined}/{request.playersNeeded})
              </AppText>
              {request.participants && request.participants.length > 0 ? (
                <View style={styles.participantsRow}>
                  <AvatarStack
                    avatars={request.participants.slice(0, 4).map((p) => p.avatarUrl)}
                    extra={Math.max(request.participants.length - 4, 0)}
                    size={36}
                  />
                  <AppText variant="caption" style={styles.participantNames}>
                    {request.participants.map((p) => p.name).join(', ')}
                  </AppText>
                </View>
              ) : (
                <AppText variant="caption">Be the first to join!</AppText>
              )}
            </View>
          </ScrollView>

          {/* Join bar */}
          <View style={[styles.joinBar, { paddingBottom: Math.max(insets.bottom, Spacing.base) }]}>
            <Button
              label={
                request.isOrganizer
                  ? 'You organize this game'
                  : request.hasJoined
                    ? 'You joined this game'
                    : request.status === 'open'
                      ? 'Join game'
                      : request.status === 'full'
                        ? 'Game is full'
                        : 'Game is closed'
              }
              disabled={!joinable}
              onPress={() => setConfirmVisible(true)}
            />
          </View>

          {/* Join confirmation sheet */}
          <Modal
            visible={confirmVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setConfirmVisible(false)}
          >
            <Pressable style={styles.sheetBackdrop} onPress={() => setConfirmVisible(false)} />
            <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, Spacing.xl) }]}>
              <AppText variant="h2">Confirm your spot</AppText>
              <AppText variant="body">
                {request.skillLevel
                  ? `This game is for ${request.skillLevel} level players. `
                  : ''}
                Please respect court rules and show up on time — organizers can rate no-shows.
              </AppText>
              <Checkbox
                checked={rulesAccepted}
                onChange={setRulesAccepted}
                label="I agree to the court rules and code of conduct"
              />
              <Button
                label="Confirm & join"
                loading={joining}
                disabled={!rulesAccepted}
                onPress={() => {
                  setConfirmVisible(false);
                  onJoin?.();
                }}
              />
            </View>
          </Modal>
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
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  organizerInfo: {
    flex: 1,
    gap: 2,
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
  participantsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  participantNames: {
    flex: 1,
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
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(35,16,67,0.35)',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.card,
    borderTopRightRadius: Radius.card,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
});
