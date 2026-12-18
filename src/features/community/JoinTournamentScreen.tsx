import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, Checkbox, ScreenHeader, TextField } from '@/components/ui';
import type { PaymentMethod, Tournament } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

export interface JoinTournamentScreenProps {
  tournament?: Tournament;
  defaultParticipantName?: string;
  paymentMethod?: PaymentMethod | null;
  loading?: boolean;
  submitting?: boolean;
  onBack?: () => void;
  onManageCards?: () => void;
  onConfirm?: (participantName: string) => void;
}

export function JoinTournamentScreen({
  tournament,
  defaultParticipantName = '',
  paymentMethod,
  loading,
  submitting,
  onBack,
  onManageCards,
  onConfirm,
}: JoinTournamentScreenProps) {
  const insets = useSafeAreaInsets();
  const [participantName, setParticipantName] = useState(defaultParticipantName);
  const [rulesAccepted, setRulesAccepted] = useState(false);

  const isTeamEntry = tournament?.entryType === 'TEAM';
  const paid = (tournament?.entryFee ?? 0) > 0;
  // A saved card is optional: card capture is not live on the backend yet.
  const canSubmit = participantName.trim() !== '' && rulesAccepted;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Join Tournament" onBack={onBack} />

      {loading || !tournament ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Order summary */}
          <View style={styles.card}>
            <AppText variant="label" color={Colors.heading}>
              {tournament.title}
            </AppText>
            <View style={styles.row}>
              <AppText variant="caption">Entry type</AppText>
              <AppText variant="label" color={Colors.heading}>
                {isTeamEntry ? 'Team' : 'Individual'}
              </AppText>
            </View>
            <View style={styles.row}>
              <AppText variant="caption">Entry fee</AppText>
              <AppText variant="label" color={Colors.heading}>
                {paid ? `$${tournament.entryFee}` : 'Free'}
              </AppText>
            </View>
            <View style={styles.row}>
              <AppText variant="caption">Spots left</AppText>
              <AppText variant="label" color={Colors.heading}>
                {tournament.spotsLeft ?? Math.max(tournament.capacity - tournament.joinedCount, 0)}
              </AppText>
            </View>
          </View>

          {/* Participant details */}
          <View style={styles.card}>
            <AppText variant="label" color={Colors.heading}>
              {isTeamEntry ? 'Team details' : 'Participant details'}
            </AppText>
            <TextField
              label={isTeamEntry ? 'Team name' : 'Full name'}
              placeholder={isTeamEntry ? 'FC Thunder' : 'Your name'}
              value={participantName}
              onChangeText={setParticipantName}
              background={Colors.card}
            />
          </View>

          {/* Payment */}
          {paid ? (
            <View style={styles.card}>
              <AppText variant="label" color={Colors.heading}>
                Payment method
              </AppText>
              {paymentMethod ? (
                <View style={styles.row}>
                  <AppText variant="body">
                    {paymentMethod.brand.toUpperCase()} •••• {paymentMethod.last4}
                  </AppText>
                  <Pressable onPress={onManageCards} hitSlop={8}>
                    <AppText variant="label" color={Colors.primary}>
                      Change
                    </AppText>
                  </Pressable>
                </View>
              ) : (
                <AppText variant="body">
                  No saved card. Online card payment is not available yet — your spot is
                  reserved and the entry fee is settled with the organizer.
                </AppText>
              )}
              {paymentMethod ? (
                <View style={styles.trustRow}>
                  <Ionicons name="lock-closed-outline" size={14} color={Colors.textBody} />
                  <AppText variant="caption">Secure payment — charged on confirmation.</AppText>
                </View>
              ) : null}
            </View>
          ) : null}

          <Checkbox
            checked={rulesAccepted}
            onChange={setRulesAccepted}
            label="I accept the tournament rules and format"
          />

          <Button
            label={
              paid && paymentMethod ? `Confirm & pay $${tournament.entryFee}` : 'Confirm registration'
            }
            loading={submitting}
            disabled={!canSubmit}
            onPress={() => onConfirm?.(participantName.trim())}
          />
        </ScrollView>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
