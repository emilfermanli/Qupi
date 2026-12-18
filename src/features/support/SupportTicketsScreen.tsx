import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppText,
  Badge,
  Button,
  FilterChip,
  ScreenHeader,
  TextArea,
  TextField,
} from '@/components/ui';
import type { CreateTicketPayload, SupportTicket, TicketStatus } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

const CATEGORIES = ['BOOKING', 'PAYMENT', 'VENUE', 'ACCOUNT', 'OTHER'];

const STATUS_COLORS: Record<TicketStatus, { background: string; color: string }> = {
  OPEN: { background: 'rgba(25,190,34,0.15)', color: Colors.green },
  PENDING_USER: { background: 'rgba(255,127,80,0.2)', color: Colors.coralInk },
  PENDING_INTERNAL: { background: 'rgba(255,127,80,0.2)', color: Colors.coralInk },
  RESOLVED: { background: 'rgba(94,246,230,0.2)', color: Colors.mintInk },
  CLOSED: { background: 'rgba(0,0,0,0.06)', color: Colors.textBody },
};

function categoryLabel(category: string): string {
  const c = category.toLowerCase();
  return c.charAt(0).toUpperCase() + c.slice(1);
}

export interface SupportTicketsScreenProps {
  tickets?: SupportTicket[];
  submitting?: boolean;
  onBack?: () => void;
  onSubmit?: (payload: CreateTicketPayload) => void;
  onCloseTicket?: (id: string) => void;
}

export function SupportTicketsScreen({
  tickets = [],
  submitting = false,
  onBack,
  onSubmit,
  onCloseTicket,
}: SupportTicketsScreenProps) {
  const [category, setCategory] = useState('BOOKING');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const canSubmit = subject.trim().length > 0 && description.trim().length > 0 && !submitting;

  const submit = () => {
    if (!canSubmit) return;
    onSubmit?.({ category, subject: subject.trim(), description: description.trim() });
    setSubject('');
    setDescription('');
  };

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Report a Problem" onBack={onBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        {/* New ticket form */}
        <View style={styles.form}>
          <AppText variant="label" color={Colors.iconMuted}>
            Category
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {CATEGORIES.map((c) => (
              <FilterChip
                key={c}
                label={categoryLabel(c)}
                selected={category === c}
                onPress={() => setCategory(c)}
              />
            ))}
          </ScrollView>

          <TextField
            label="Subject"
            placeholder="e.g. Refund not received"
            value={subject}
            onChangeText={setSubject}
            background={Colors.card}
          />
          <TextArea
            label="Description"
            placeholder="Tell us what happened..."
            value={description}
            onChangeText={setDescription}
            minHeight={120}
          />
          <Button label={submitting ? 'Sending...' : 'Submit Ticket'} onPress={submit} />
        </View>

        {/* Existing tickets */}
        <View style={styles.listSection}>
          <AppText variant="label" color={Colors.iconMuted}>
            My Tickets
          </AppText>
          {tickets.length === 0 ? (
            <AppText variant="body" style={styles.emptyText}>
              No tickets yet.
            </AppText>
          ) : (
            tickets.map((t) => {
              const statusStyle = t.status ? STATUS_COLORS[t.status] : undefined;
              // The server only lets finished tickets be removed (409 on open ones).
              const closable = t.status === 'CLOSED' || t.status === 'RESOLVED';
              return (
                <View key={t.id} style={styles.ticket}>
                  <View style={styles.ticketText}>
                    <AppText variant="bodyStrong" numberOfLines={1}>
                      {t.subject}
                    </AppText>
                    <AppText variant="caption" numberOfLines={2}>
                      {categoryLabel(t.category)}
                      {t.description ? ` • ${t.description}` : ''}
                    </AppText>
                  </View>
                  {t.status ? (
                    <Badge
                      label={t.status.replace(/_/g, ' ')}
                      background={statusStyle?.background}
                      color={statusStyle?.color}
                    />
                  ) : null}
                  {closable ? (
                    <Pressable
                      onPress={() => onCloseTicket?.(t.id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Remove ticket"
                    >
                      <Ionicons name="trash-outline" size={18} color={Colors.textPlaceholder} />
                    </Pressable>
                  ) : null}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  form: {
    gap: Spacing.base,
  },
  chips: {
    gap: Spacing.md,
    paddingRight: Spacing.lg,
  },
  listSection: {
    gap: Spacing.md,
  },
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.base,
  },
  ticketText: {
    flex: 1,
    gap: 2,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
});
