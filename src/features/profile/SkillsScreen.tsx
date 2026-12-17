import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, ScreenHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { SkillCard } from './components/SkillCard';
import { SPORTS_CATALOG, type SkillLevel } from './sportsCatalog';

export interface SkillsScreenProps {
  /** Sport keys to show skill selectors for. */
  sports?: string[];
  initial?: Record<string, SkillLevel>;
  onBack?: () => void;
  onSave?: (levels: Record<string, SkillLevel>) => void;
}

export function SkillsScreen({
  sports = ['football', 'basketball', 'padel'],
  initial = { football: 'Intermediate', basketball: 'Advanced' },
  onBack,
  onSave,
}: SkillsScreenProps) {
  const [levels, setLevels] = useState<Record<string, SkillLevel>>(initial);

  const list = useMemo(
    () => SPORTS_CATALOG.filter((s) => sports.includes(s.key)),
    [sports],
  );

  const setLevel = (key: string) => (level: SkillLevel) =>
    setLevels((prev) => ({ ...prev, [key]: level }));

  const ratedCount = list.filter((s) => levels[s.key]).length;

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Your Skills" onBack={onBack} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.intro}>
          <AppText variant="body">
            Set your level for each sport so we can match you with the right games.
          </AppText>
        </View>

        {list.map((s) => (
          <SkillCard key={s.key} sport={s} level={levels[s.key]} onChange={setLevel(s.key)} />
        ))}

        {list.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="sparkles-outline" size={28} color={Colors.textBody} />
            <AppText variant="body" style={styles.emptyText}>
              Add favorite sports first to rate your skills.
            </AppText>
          </View>
        )}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Button
          label={`Save Skills (${ratedCount}/${list.length})`}
          onPress={() => onSave?.(levels)}
        />
      </SafeAreaView>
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
    gap: Spacing.base,
  },
  intro: {
    paddingRight: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xxxl,
  },
  emptyText: {
    textAlign: 'center',
  },
  footer: {
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
});
