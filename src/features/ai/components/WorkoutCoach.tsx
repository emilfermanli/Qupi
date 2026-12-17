import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { SPORTS_CATALOG } from '@/features/profile/sportsCatalog';
import { Colors, Radius, Spacing } from '@/theme';

import { COACH_PLANS, LEVEL_TIPS } from '../data';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export function WorkoutCoach() {
  const [sport, setSport] = useState(SPORTS_CATALOG[0].key);
  const [level, setLevel] = useState('Beginner');

  const selected = SPORTS_CATALOG.find((s) => s.key === sport) ?? SPORTS_CATALOG[0];
  const plan = COACH_PLANS[sport];

  return (
    <View style={styles.root}>
      {/* Sport picker */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sportRow}>
        {SPORTS_CATALOG.map((s) => {
          const on = s.key === sport;
          return (
            <Pressable
              key={s.key}
              onPress={() => setSport(s.key)}
              accessibilityRole="button"
              style={[styles.sportChip, on && styles.sportChipOn]}
            >
              <View style={[styles.sportIcon, { backgroundColor: s.tint }]}>
                <MaterialCommunityIcons name={s.icon} size={18} color={s.ink} />
              </View>
              <AppText variant="label" color={on ? Colors.primary : Colors.textBody}>
                {s.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Level picker */}
      <View style={styles.levels}>
        {LEVELS.map((l) => {
          const on = l === level;
          return (
            <Pressable
              key={l}
              onPress={() => setLevel(l)}
              style={[styles.levelChip, on ? styles.levelOn : styles.levelOff]}
            >
              <AppText variant="label" color={on ? Colors.mintInk : Colors.heading}>
                {l}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {plan && (
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <View style={[styles.sportIcon, { backgroundColor: selected.tint }]}>
              <MaterialCommunityIcons name={selected.icon} size={20} color={selected.ink} />
            </View>
            <View style={styles.planTitle}>
              <AppText variant="bodyStrong">{selected.label} Plan</AppText>
              <AppText variant="caption">{plan.focus}</AppText>
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="label" color={Colors.heading}>
              WARM-UP
            </AppText>
            {plan.warmup.map((item) => (
              <View key={item} style={styles.listRow}>
                <Ionicons name="flame-outline" size={14} color={Colors.coral} />
                <AppText variant="body" style={styles.listText}>
                  {item}
                </AppText>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <AppText variant="label" color={Colors.heading}>
              SESSION DRILLS
            </AppText>
            {plan.drills.map((item) => (
              <View key={item} style={styles.listRow}>
                <Ionicons name="checkmark-circle-outline" size={14} color={Colors.mintInk} />
                <AppText variant="body" style={styles.listText}>
                  {item}
                </AppText>
              </View>
            ))}
          </View>

          <View style={styles.weeklyCard}>
            <Ionicons name="calendar-outline" size={16} color={Colors.heading} />
            <AppText variant="caption" style={styles.listText}>
              {plan.weekly}
            </AppText>
          </View>

          <View style={styles.tipCard}>
            <Ionicons name="sparkles" size={16} color={Colors.primary} />
            <AppText variant="caption" style={styles.listText}>
              {LEVEL_TIPS[level]}
            </AppText>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.base },
  sportRow: { gap: Spacing.sm, paddingRight: Spacing.base },
  sportChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.divider,
    backgroundColor: Colors.card,
    paddingVertical: Spacing.xs,
    paddingLeft: Spacing.xs,
    paddingRight: Spacing.base,
  },
  sportChipOn: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceVioletSoft,
  },
  sportIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levels: { flexDirection: 'row', gap: Spacing.md },
  levelChip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
  },
  levelOn: { backgroundColor: Colors.mint, borderColor: Colors.mint },
  levelOff: { backgroundColor: Colors.card, borderColor: Colors.divider },
  planCard: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  planHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  planTitle: { flex: 1, gap: 2 },
  section: { gap: Spacing.sm },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  listText: { flex: 1 },
  weeklyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.md,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceViolet,
    padding: Spacing.md,
  },
});
