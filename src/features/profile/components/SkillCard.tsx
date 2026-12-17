import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, FilterChip } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import { SKILL_LEVELS, type SkillLevel, type Sport } from '../sportsCatalog';

export interface SkillCardProps {
  sport: Sport;
  level?: SkillLevel;
  onChange?: (level: SkillLevel) => void;
}

/** Card letting the user set their skill level for a single sport. */
export const SkillCard = memo(function SkillCard({ sport, level, onChange }: SkillCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={[styles.puck, { backgroundColor: sport.tint }]}>
          <MaterialCommunityIcons name={sport.icon} size={20} color={sport.ink} />
        </View>
        <AppText variant="body" color={Colors.heading}>
          {sport.label}
        </AppText>
      </View>

      <View style={styles.levels}>
        {SKILL_LEVELS.map((lvl) => (
          <FilterChip
            key={lvl}
            label={lvl}
            variant="soft"
            selected={level === lvl}
            onPress={() => onChange?.(lvl)}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.surfaceVioletSoft,
    padding: Spacing.xl,
    gap: Spacing.base,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  puck: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
