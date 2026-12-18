import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, ScreenHeader } from '@/components/ui';
import type { Venue } from '@/lib/api';
import { Colors, Spacing } from '@/theme';

import { sportLabel, useFavoriteVenues, venueMeta, venuePrice } from './api';
import { VenueListCard } from './components/VenueListCard';

export interface SavedVenuesScreenProps {
  onBack?: () => void;
  onOpenVenue?: (venue: Venue) => void;
  onExplore?: () => void;
}

export function SavedVenuesScreen({ onBack, onOpenVenue, onExplore }: SavedVenuesScreenProps) {
  const insets = useSafeAreaInsets();
  const { data: venues, isLoading } = useFavoriteVenues();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Saved Venues" onBack={onBack} />

      {isLoading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={venues}
          keyExtractor={(v) => v.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.base }} />}
          ListEmptyComponent={
            <View style={styles.stateWrap}>
              <Ionicons name="bookmark-outline" size={40} color={Colors.textPlaceholder} />
              <AppText variant="body" style={styles.stateText}>
                No saved venues yet.{'\n'}Tap the star on any venue to save it here.
              </AppText>
              <Button label="Explore venues" size="sm" fullWidth={false} onPress={onExplore} />
            </View>
          }
          renderItem={({ item }) => (
            <VenueListCard
              name={item.name}
              meta={venueMeta(item)}
              price={venuePrice(item)}
              rating={item.rating.toFixed(1)}
              sports={item.sports.map(sportLabel)}
              verified={item.verified}
              image={item.photos[0]}
              onPress={() => onOpenVenue?.(item)}
            />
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
    paddingTop: Spacing.base,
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
});
