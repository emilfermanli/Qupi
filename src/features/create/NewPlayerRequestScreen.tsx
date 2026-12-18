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

import { AppText, ScreenHeader, TextArea } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import { BookingSelectCard, type Booking } from './components/BookingSelectCard';

const SKILLS = ['Beginner', 'Intermediate', 'Advanced', 'Pro'];
const POSITIONS = ['Any', 'Goalkeeper', 'Defender', 'Midfielder', 'Forward'];
/** Label -> `contactMethod` value stored by the backend. */
const CONTACTS = [
  { label: 'In-app chat', value: 'chat' },
  { label: 'Phone', value: 'phone' },
];

export interface PlayerRequestFormValues {
  bookingId: string;
  playersNeeded: number;
  skillLevel: string;
  description: string;
  /** Omitted when the organizer accepts any position. */
  position?: string;
  contactMethod: string;
}

export interface NewPlayerRequestScreenProps {
  /** Confirmed bookings the request can be attached to. */
  bookings?: Booking[];
  publishing?: boolean;
  onBack?: () => void;
  onPublish?: (values: PlayerRequestFormValues) => void;
}

export function NewPlayerRequestScreen({
  bookings = [],
  publishing,
  onBack,
  onPublish,
}: NewPlayerRequestScreenProps) {
  const [booking, setBooking] = useState<string | undefined>(undefined);
  const [players, setPlayers] = useState(2);
  const [skill, setSkill] = useState('Beginner');
  const [desc, setDesc] = useState('');
  const [position, setPosition] = useState('Any');
  const [contact, setContact] = useState(CONTACTS[0].value);

  const selectedBookingId = booking ?? bookings[0]?.id;

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <View style={[styles.blob, styles.blobTop]} pointerEvents="none" />
      <View style={[styles.blob, styles.blobBottom]} pointerEvents="none" />

      <ScreenHeader wordmark onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          {/* Hero */}
          <View style={styles.hero}>
            <AppText variant="h2">New Player Request</AppText>
            <AppText variant="body">Missing a player? Let the Qupi community help.</AppText>
          </View>

          {/* Booking selection */}
          <View style={styles.bookingCard}>
            <AppText variant="body" color={Colors.textBody}>
              Select Your Booking
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bookingRow}>
              {bookings.length === 0 ? (
                <AppText variant="caption">No confirmed bookings — book a venue first.</AppText>
              ) : (
                bookings.map((b) => (
                  <BookingSelectCard
                    key={b.id}
                    booking={b}
                    selected={b.id === selectedBookingId}
                    onPress={() => setBooking(b.id)}
                  />
                ))
              )}
            </ScrollView>
          </View>

          {/* Sport, venue and time come from the selected booking on the server. */}

          {/* Players needed */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Players Needed
            </AppText>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setPlayers((v) => Math.max(1, v - 1))}
                style={[styles.stepBtn, styles.stepMinus]}
                accessibilityLabel="Decrease"
              >
                <Ionicons name="remove" size={16} color={Colors.primary} />
              </Pressable>
              <AppText variant="body" color={Colors.heading}>
                {players}
              </AppText>
              <Pressable
                onPress={() => setPlayers((v) => Math.min(21, v + 1))}
                style={[styles.stepBtn, styles.stepPlus]}
                accessibilityLabel="Increase"
              >
                <Ionicons name="add" size={16} color={Colors.white} />
              </Pressable>
            </View>
          </View>

          {/* Skill level */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Skill Level Preferred
            </AppText>
            <View style={styles.chips}>
              {SKILLS.map((s) => {
                const on = s === skill;
                return (
                  <Pressable
                    key={s}
                    onPress={() => setSkill(s)}
                    style={[styles.skillChip, on ? styles.skillOn : styles.skillOff]}
                  >
                    <AppText variant="label" color={on ? Colors.mintInk : Colors.heading}>
                      {s}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Position + contact */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Specific Position
            </AppText>
            <View style={styles.chips}>
              {POSITIONS.map((p) => {
                const on = p === position;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setPosition(p)}
                    style={[styles.skillChip, on ? styles.skillOn : styles.skillOff]}
                  >
                    <AppText variant="label" color={on ? Colors.mintInk : Colors.heading}>
                      {p}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Contact Method
            </AppText>
            <View style={styles.chips}>
              {CONTACTS.map((c) => {
                const on = c.value === contact;
                return (
                  <Pressable
                    key={c.value}
                    onPress={() => setContact(c.value)}
                    style={[styles.skillChip, on ? styles.skillOn : styles.skillOff]}
                  >
                    <AppText variant="label" color={on ? Colors.mintInk : Colors.heading}>
                      {c.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Description */}
          <TextArea
            label="Short Description"
            placeholder="Mention rules, vibes, or any specific details..."
            value={desc}
            onChangeText={setDesc}
            minHeight={110}
          />

          {/* Publish */}
          <Pressable
            onPress={() =>
              !publishing &&
              selectedBookingId &&
              onPublish?.({
                bookingId: selectedBookingId,
                playersNeeded: players,
                skillLevel: skill,
                description: desc.trim(),
                position: position === 'Any' ? undefined : position,
                contactMethod: contact,
              })
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.publish,
              !selectedBookingId && styles.publishDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="paper-plane" size={18} color={Colors.white} />
            <AppText variant="button" color={Colors.white}>
              Publish Request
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
  blobTop: { top: -250, right: -120, width: 500, height: 500, backgroundColor: 'rgba(164,60,18,0.05)' },
  blobBottom: { bottom: -140, left: -200, width: 400, height: 400, backgroundColor: 'rgba(0,106,98,0.05)' },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  hero: { gap: Spacing.xs },
  bookingCard: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.violetTint,
    padding: Spacing.xl,
    gap: Spacing.base,
  },
  bookingRow: { gap: Spacing.base, paddingRight: Spacing.base },
  field: { gap: Spacing.sm },
  label: { paddingHorizontal: Spacing.xs },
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  skillChip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
  },
  skillOn: { backgroundColor: Colors.mint, borderColor: Colors.mint },
  skillOff: { backgroundColor: Colors.card, borderColor: Colors.divider },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.xl,
  },
  toggleText: { gap: 2, flex: 1 },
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
  publishDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
