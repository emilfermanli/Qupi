import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

interface OptionProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
}

const Option = memo(function Option({ icon, iconBg, iconColor, title, subtitle, onPress }: OptionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      <View style={[styles.optionIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={24} color={iconColor} />
      </View>
      <View style={styles.optionText}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption">{subtitle}</AppText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.divider} />
    </Pressable>
  );
});

export interface CreateMenuScreenProps {
  onClose?: () => void;
  onFindPlayers?: () => void;
  onFindTeam?: () => void;
  onHostTournament?: () => void;
}

export function CreateMenuScreen({ onClose, onFindPlayers, onFindTeam, onHostTournament }: CreateMenuScreenProps) {
  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      {/* Top inset comes from ScreenHeader itself. */}
      <SafeAreaView edges={['bottom']} style={styles.flex}>
        <ScreenHeader title="Create" onClose={onClose} />

        <AppText variant="body" style={styles.intro}>
          What would you like to start?
        </AppText>

        <View style={styles.options}>
          <Option
            icon="person"
            iconBg="rgba(0,106,98,0.1)"
            iconColor={Colors.teal}
            title="Find Players"
            subtitle="Post a request to fill your game"
            onPress={onFindPlayers}
          />
          {/* "Find a Team" (POST /team-requests) and "Host Tournament"
              (POST /tournaments) have no backend endpoints yet — options are
              hidden until the server ships them. Screens/hooks are kept. */}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  options: {
    padding: Spacing.lg,
    gap: Spacing.base,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
});
