import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppText, ScreenHeader, SelectField, TextArea, TextField, Toggle } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

const FORMATS = ['5-a-side', '3v3', 'Singles', 'Doubles'];

export interface TournamentFormValues {
  title: string;
  format: string;
  entryFee: number;
  prizePool: string;
  capacity: number;
  description: string;
}

export interface CreateTournamentScreenProps {
  publishing?: boolean;
  onBack?: () => void;
  onPublish?: (values: TournamentFormValues) => void;
}

export function CreateTournamentScreen({
  publishing,
  onBack,
  onPublish,
}: CreateTournamentScreenProps) {
  const [name, setName] = useState('');
  const [format, setFormat] = useState('5-a-side');
  const [fee, setFee] = useState('');
  const [prize, setPrize] = useState('');
  const [teams, setTeams] = useState(8);
  const [desc, setDesc] = useState('');
  const [paid, setPaid] = useState(true);

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <View style={[styles.blob, styles.blobTop]} pointerEvents="none" />

      <ScreenHeader wordmark onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.hero}>
            <AppText variant="h2">Host a Tournament</AppText>
            <AppText variant="body">Set up your event and rally the community.</AppText>
          </View>

          <TextField
            label="Tournament Name"
            placeholder="e.g. Golden Goal Cup"
            value={name}
            onChangeText={setName}
            background={Colors.card}
            autoCapitalize="words"
          />

          <SelectField label="Sport" value="Football" />

          {/* Format chips */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Format
            </AppText>
            <View style={styles.chips}>
              {FORMATS.map((f) => {
                const on = f === format;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFormat(f)}
                    style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
                  >
                    <AppText variant="label" color={on ? Colors.primary : Colors.heading}>
                      {f}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <SelectField
            label="Date & Time"
            value="Select date"
            placeholder
            leading={<Ionicons name="calendar-outline" size={18} color={Colors.textBody} />}
          />

          {/* Paid toggle */}
          <View style={styles.toggleCard}>
            <View style={styles.toggleText}>
              <AppText variant="body" color={Colors.heading}>
                Paid Entry
              </AppText>
              <AppText variant="caption">Charge teams an entry fee</AppText>
            </View>
            <Toggle value={paid} onChange={setPaid} />
          </View>

          {paid && (
            <View style={styles.row}>
              <View style={styles.col}>
                <TextField
                  label="Entry Fee"
                  placeholder="$20"
                  value={fee}
                  onChangeText={setFee}
                  background={Colors.card}
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.col}>
                <TextField
                  label="Prize Pool"
                  placeholder="$500"
                  value={prize}
                  onChangeText={setPrize}
                  background={Colors.card}
                  keyboardType="number-pad"
                />
              </View>
            </View>
          )}

          {/* Max teams stepper */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Max Teams
            </AppText>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setTeams((v) => Math.max(2, v - 2))}
                style={[styles.stepBtn, styles.stepMinus]}
                accessibilityLabel="Decrease"
              >
                <Ionicons name="remove" size={16} color={Colors.primary} />
              </Pressable>
              <AppText variant="body" color={Colors.heading}>
                {teams}
              </AppText>
              <Pressable
                onPress={() => setTeams((v) => Math.min(64, v + 2))}
                style={[styles.stepBtn, styles.stepPlus]}
                accessibilityLabel="Increase"
              >
                <Ionicons name="add" size={16} color={Colors.white} />
              </Pressable>
            </View>
          </View>

          <TextArea
            label="Description"
            placeholder="Rules, format details, what's at stake..."
            value={desc}
            onChangeText={setDesc}
            minHeight={110}
          />

          <Pressable
            onPress={() =>
              !publishing &&
              name.trim() &&
              onPublish?.({
                title: name.trim(),
                format,
                entryFee: paid ? Number(fee) || 0 : 0,
                prizePool: prize.trim(),
                capacity: teams,
                description: desc.trim(),
              })
            }
            accessibilityRole="button"
            style={({ pressed }) => [styles.publish, pressed && styles.pressed]}
          >
            <Ionicons name="trophy" size={18} color={Colors.white} />
            <AppText variant="button" color={Colors.white}>
              Publish Tournament
            </AppText>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  blob: { position: 'absolute', borderRadius: Radius.pill },
  blobTop: { top: -250, left: -150, width: 500, height: 500, backgroundColor: 'rgba(164,60,18,0.05)' },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  hero: { gap: Spacing.xs },
  field: { gap: Spacing.sm },
  label: { paddingHorizontal: Spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  chip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
  },
  chipOn: { backgroundColor: Colors.violetTint, borderColor: Colors.primary },
  chipOff: { backgroundColor: Colors.card, borderColor: Colors.divider },
  row: { flexDirection: 'row', gap: Spacing.base },
  col: { flex: 1 },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.xl,
  },
  toggleText: { gap: 2, flex: 1 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 58,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  stepBtn: { width: 32, height: 32, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  stepMinus: { backgroundColor: Colors.surfaceVioletSoft },
  stepPlus: { backgroundColor: Colors.primary },
  publish: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    marginTop: Spacing.sm,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
