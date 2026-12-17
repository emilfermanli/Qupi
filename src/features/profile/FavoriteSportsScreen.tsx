import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Chip, ScreenHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { SportSelectTile } from './components/SportSelectTile';
import { SPORTS_CATALOG } from './sportsCatalog';

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export interface FavoriteSportsScreenProps {
  initial?: string[];
  onBack?: () => void;
  onSave?: (keys: string[]) => void;
}

export function FavoriteSportsScreen({
  initial = ['football', 'basketball', 'padel'],
  onBack,
  onSave,
}: FavoriteSportsScreenProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(initial));

  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const chosen = useMemo(
    () => SPORTS_CATALOG.filter((s) => selected.has(s.key)),
    [selected],
  );

  const rows = chunk(SPORTS_CATALOG, 2);

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Favorite Sports" onBack={onBack} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.intro}>
          <AppText variant="body">
            Pick the sports you love — we&apos;ll personalize your feed and matches.
          </AppText>
        </View>

        {/* Selected preview */}
        {chosen.length > 0 && (
          <View style={styles.section}>
            <AppText variant="label" color={Colors.textBody}>
              YOUR FAVORITES ({chosen.length})
            </AppText>
            <View style={styles.chips}>
              {chosen.map((s) => (
                <Chip
                  key={s.key}
                  label={s.label}
                  onPress={() => toggle(s.key)}
                  background={Colors.violetTint}
                  color={Colors.heading}
                  icon={<Ionicons name="close" size={14} color={Colors.textBody} />}
                />
              ))}
            </View>
          </View>
        )}

        {/* Grid */}
        <View style={styles.grid}>
          {rows.map((row, ri) => (
            <View key={ri} style={styles.gridRow}>
              {row.map((s) => (
                <SportSelectTile
                  key={s.key}
                  sport={s}
                  selected={selected.has(s.key)}
                  onPress={() => toggle(s.key)}
                />
              ))}
              {row.length === 1 && <View style={styles.spacer} />}
            </View>
          ))}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Button
          label={`Save ${chosen.length} ${chosen.length === 1 ? 'Sport' : 'Sports'}`}
          onPress={() => onSave?.([...selected])}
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
    gap: Spacing.xl,
  },
  intro: {
    paddingRight: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  grid: {
    gap: Spacing.base,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  spacer: {
    flex: 1,
  },
  footer: {
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
});
