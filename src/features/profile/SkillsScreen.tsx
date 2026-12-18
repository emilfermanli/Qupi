import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import { SKILL_LEVELS, type SkillLevel } from './sportsCatalog';

const LEVEL_HINTS: Record<SkillLevel, string> = {
  Beginner: 'New to the game or play casually.',
  Intermediate: 'Play regularly and know the rules well.',
  Advanced: 'Competitive player with solid technique.',
  Pro: 'Tournament or club-level experience.',
};

export interface SkillsScreenProps {
  /** Current level — the backend keeps a single level per player. */
  initial?: SkillLevel;
  saving?: boolean;
  onBack?: () => void;
  onSave?: (level: SkillLevel) => void;
}

export function SkillsScreen({ initial, saving, onBack, onSave }: SkillsScreenProps) {
  const [level, setLevel] = useState<SkillLevel | undefined>(initial);

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader title="Your Skill Level" onBack={onBack} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.intro}>
          <AppText variant="body">
            Pick the level that describes you best so we can match you with the right games.
          </AppText>
        </View>

        {SKILL_LEVELS.map((lvl) => {
          const selected = lvl === level;
          return (
            <Pressable
              key={lvl}
              onPress={() => setLevel(lvl)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.card, selected && styles.cardSelected]}
            >
              <View style={styles.cardText}>
                <AppText variant="label" color={Colors.heading}>
                  {lvl}
                </AppText>
                <AppText variant="caption">{LEVEL_HINTS[lvl]}</AppText>
              </View>
              <Ionicons
                name={selected ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={selected ? Colors.primary : Colors.textPlaceholder}
              />
            </Pressable>
          );
        })}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Button
          label="Save Skill Level"
          loading={saving}
          disabled={!level}
          onPress={() => level && onSave?.(level)}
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
  },
  cardSelected: {
    borderColor: Colors.primary,
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  footer: {
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
});
