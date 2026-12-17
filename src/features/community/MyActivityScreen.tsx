import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Badge, ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface MyActivityItem {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  statusColor?: string;
}

export interface MyActivityScreenProps {
  title: string;
  items?: MyActivityItem[];
  loading?: boolean;
  emptyText?: string;
  onBack?: () => void;
  onOpenItem?: (id: string) => void;
}

/** Generic "my stuff" list — used for My Tournaments and My Player Requests. */
export function MyActivityScreen({
  title,
  items = [],
  loading,
  emptyText = 'Nothing here yet.',
  onBack,
  onOpenItem,
}: MyActivityScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScreenHeader title={title} onBack={onBack} />

      {loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.base }} />}
          ListEmptyComponent={
            <View style={styles.stateWrap}>
              <Ionicons name="albums-outline" size={40} color={Colors.textPlaceholder} />
              <AppText variant="body" style={styles.stateText}>
                {emptyText}
              </AppText>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => onOpenItem?.(item.id)} style={styles.card}>
              <View style={styles.cardBody}>
                <AppText variant="label" color={Colors.heading}>
                  {item.title}
                </AppText>
                <AppText variant="caption">{item.subtitle}</AppText>
              </View>
              <Badge
                label={item.status.toUpperCase()}
                background={Colors.surfaceVioletSoft}
                color={item.statusColor ?? Colors.primary}
              />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screen,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  stateWrap: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.xxxl * 2,
    paddingHorizontal: Spacing.lg,
  },
  stateText: {
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
  },
  cardBody: {
    flex: 1,
    gap: Spacing.xs,
  },
});
