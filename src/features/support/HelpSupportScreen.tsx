import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText, ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/theme';

import { ContactRow } from './components/ContactRow';
import { SupportCard } from './components/SupportCard';

const QUICK_CHIPS = [
  { label: 'Booking Issues', bg: 'rgba(94,246,230,0.2)', border: 'rgba(94,246,230,0.3)', color: Colors.mintInk },
  { label: 'Payment Issues', bg: 'rgba(255,127,80,0.2)', border: 'rgba(255,127,80,0.3)', color: Colors.coralInk },
  { label: 'Venue Issues', bg: 'rgba(25,190,34,0.1)', border: 'rgba(25,190,34,0.3)', color: Colors.badgeGreenInk },
];

export interface HelpSupportScreenProps {
  onBack?: () => void;
  onReportProblem?: () => void;
}

export function HelpSupportScreen({ onBack, onReportProblem }: HelpSupportScreenProps) {
  const [query, setQuery] = useState('');

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Help & Support" onBack={onBack} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Search */}
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={Colors.iconMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="How can we help?"
            placeholderTextColor={Colors.textPlaceholder}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
        </View>

        {/* Quick chips */}
        <View style={styles.section}>
          <AppText variant="label" color={Colors.iconMuted}>
            Quick Links
          </AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {QUICK_CHIPS.map((c) => (
              <Pressable
                key={c.label}
                style={[styles.chip, { backgroundColor: c.bg, borderColor: c.border }]}
              >
                <AppText variant="label" color={c.color}>
                  {c.label}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* FAQ + bento */}
        <View style={styles.bento}>
          <Pressable style={styles.faq} accessibilityRole="button">
            <Ionicons
              name="chatbubbles"
              size={96}
              color={Colors.heading}
              style={styles.faqWatermark}
            />
            <Ionicons name="sparkles" size={24} color={Colors.primary} />
            <AppText variant="body" color={Colors.heading} style={styles.faqTitle}>
              FAQ
            </AppText>
            <AppText variant="body" color={Colors.heading}>
              Find answers quickly
            </AppText>
          </Pressable>

          <View style={styles.bentoRow}>
            <SupportCard
              title={'Report a\nProblem'}
              subtitle="Found a bug?"
              icon="warning"
              iconColor={Colors.danger}
              onPress={onReportProblem}
            />
            <SupportCard
              title="Guides"
              subtitle="Master Qupi"
              icon="book"
              iconColor={Colors.green}
            />
          </View>
        </View>

        {/* Playful illustration */}
        <LinearGradient
          colors={[Colors.primary, Colors.coral]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.illustration}
        >
          <Ionicons name="happy" size={72} color="rgba(255,255,255,0.2)" style={styles.illoWatermark} />
          <AppText variant="body" color={Colors.white}>
            Need a human?
          </AppText>
          <AppText variant="body" color="rgba(255,255,255,0.8)">
            Our team is available 24/7 to help you win.
          </AppText>
        </LinearGradient>

        {/* Chat CTA */}
        <Pressable style={styles.chat} accessibilityRole="button">
          <Ionicons name="chatbubble-ellipses" size={20} color={Colors.mintInk} />
          <AppText variant="label" color={Colors.mintInk}>
            Chat with Support
          </AppText>
        </Pressable>

        {/* Other ways */}
        <View style={styles.section}>
          <AppText variant="label" color={Colors.iconMuted}>
            Other Ways to Connect
          </AppText>
          <View style={styles.contactCard}>
            <ContactRow
              title="Email Support"
              subtitle="Response within 24h"
              icon="mail"
              iconColor={Colors.primary}
              iconBackground="rgba(164,60,18,0.1)"
            />
            <ContactRow
              title="Phone Support"
              subtitle="Available 9am - 6pm"
              icon="call"
              iconColor={Colors.teal}
              iconBackground="rgba(0,106,98,0.1)"
              divided
            />
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 56,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.screen,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
  },
  searchInput: {
    flex: 1,
    ...Typography.input,
    paddingVertical: 0,
  },
  section: {
    gap: Spacing.md,
  },
  chips: {
    gap: Spacing.md,
    paddingRight: Spacing.lg,
  },
  chip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  bento: {
    gap: Spacing.base,
  },
  faq: {
    borderRadius: Radius.card,
    backgroundColor: Colors.violetTint,
    padding: Spacing.xl,
    gap: Spacing.xs,
    overflow: 'hidden',
    minHeight: 160,
  },
  faqWatermark: {
    position: 'absolute',
    right: -8,
    bottom: -8,
    opacity: 0.12,
  },
  faqTitle: {
    marginTop: Spacing.md,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  illustration: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    gap: Spacing.xs,
    minHeight: 140,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  illoWatermark: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
  },
  chat: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.mint,
  },
  contactCard: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    overflow: 'hidden',
  },
});
