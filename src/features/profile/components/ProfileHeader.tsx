import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface ProfileBadge {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  background: string;
  borderColor: string;
  color: string;
}

export interface ProfileHeaderProps {
  name: string;
  handle: string;
  badges: ProfileBadge[];
  onEdit?: () => void;
  onEditAvatar?: () => void;
}

/** Avatar, name, achievement badges and the edit-profile CTA. */
export const ProfileHeader = memo(function ProfileHeader({
  name,
  handle,
  badges,
  onEdit,
  onEditAvatar,
}: ProfileHeaderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatarRing}>
          <Avatar size={88} />
        </View>
        <Pressable
          onPress={onEditAvatar}
          style={styles.editBadge}
          accessibilityLabel="Change photo"
        >
          <Ionicons name="pencil" size={14} color={Colors.white} />
        </Pressable>
      </View>

      <AppText variant="h2" style={styles.center}>
        {name}
      </AppText>

      <View style={styles.badges}>
        {badges.map((b) => (
          <View
            key={b.label}
            style={[styles.badge, { backgroundColor: b.background, borderColor: b.borderColor }]}
          >
            <Ionicons name={b.icon} size={12} color={b.color} />
            <AppText variant="label" color={b.color}>
              {b.label}
            </AppText>
          </View>
        ))}
      </View>

      <AppText variant="body" style={styles.center}>
        {handle}
      </AppText>

      <Button
        label="Edit Profile"
        size="sm"
        fullWidth={false}
        onPress={onEdit}
        style={styles.editBtn}
        icon={<Ionicons name="create-outline" size={18} color={Colors.white} />}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  center: {
    textAlign: 'center',
  },
  avatarWrap: {
    width: 96,
    height: 96,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: Radius.pill,
    padding: 4,
    backgroundColor: Colors.screen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.heading,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  editBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    backgroundColor: Colors.teal,
    borderWidth: 2,
    borderColor: Colors.screen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
  },
  editBtn: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xxl,
  },
});
