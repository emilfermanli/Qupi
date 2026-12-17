import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button, Chip } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

type MCIName = keyof typeof MaterialCommunityIcons.glyphMap;

export type OpenPlayType = 'needPlayers' | 'needTeam';

export interface OpenPlayItem {
  id: string;
  type: OpenPlayType;
  /** Team name or person name. */
  name: string;
  sport: string;
  sportIcon: MCIName;
  level: string;
  when: string;
  location: string;
  /** Positions still needed (only for `needPlayers`). */
  positions?: string[];
  note: string;
}

export interface OpenPlayCardProps {
  item: OpenPlayItem;
  onAction?: () => void;
}

/**
 * Pickup / matchmaking card — either a team recruiting players for specific
 * positions, or an individual looking to join a team.
 */
export const OpenPlayCard = memo(function OpenPlayCard({ item, onAction }: OpenPlayCardProps) {
  const needPlayers = item.type === 'needPlayers';
  const accent = needPlayers ? Colors.teal : Colors.primary;
  const tagBg = needPlayers ? 'rgba(0,106,98,0.1)' : 'rgba(164,60,18,0.1)';

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.leading}>
          {needPlayers ? (
            <View style={[styles.crest, { backgroundColor: tagBg }]}>
              <MaterialCommunityIcons name={item.sportIcon} size={22} color={accent} />
            </View>
          ) : (
            <Avatar size={44} ring={accent} />
          )}
          <View style={styles.title}>
            <AppText variant="label" color={Colors.heading}>
              {item.name}
            </AppText>
            <AppText variant="caption">
              {item.sport} • {item.level}
            </AppText>
          </View>
        </View>
        <View style={[styles.typeTag, { backgroundColor: tagBg }]}>
          <AppText variant="badge" color={accent}>
            {needPlayers ? 'NEEDS PLAYERS' : 'FREE AGENT'}
          </AppText>
        </View>
      </View>

      <AppText variant="body">{item.note}</AppText>

      {needPlayers && item.positions && item.positions.length > 0 && (
        <View style={styles.positions}>
          {item.positions.map((p) => (
            <Chip key={p} label={p} background={Colors.surfaceViolet} color={Colors.heading} />
          ))}
        </View>
      )}

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={Colors.textBody} />
          <AppText variant="caption">{item.when}</AppText>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={14} color={Colors.textBody} />
          <AppText variant="caption">{item.location}</AppText>
        </View>
      </View>

      <Button
        label={needPlayers ? 'Request to Join' : 'Invite to Team'}
        size="sm"
        onPress={onAction}
        style={styles.cta}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  crest: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    gap: 2,
  },
  typeTag: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  positions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.base,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cta: {
    alignSelf: 'stretch',
    marginTop: Spacing.xs,
  },
});
