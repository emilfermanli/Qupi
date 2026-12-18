import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, FilterChip, ScreenHeader } from '@/components/ui';
import type { Venue } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

import { sportLabel, useSports, useVenues, venueMeta, venuePrice, type VenueFilters } from './api';
import { VenueListCard } from './components/VenueListCard';

export interface VenueListScreenProps {
  initialFilters?: VenueFilters;
  onBack?: () => void;
  onOpenFilters?: () => void;
  onOpenVenue?: (venue: Venue) => void;
}

export function VenueListScreen({
  initialFilters = {},
  onBack,
  onOpenFilters,
  onOpenVenue,
}: VenueListScreenProps) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState(initialFilters.q ?? '');
  const [sport, setSport] = useState<string | undefined>(initialFilters.sport);

  const { data: sports } = useSports();
  const { data: venues, isLoading, isError, refetch } = useVenues({
    ...initialFilters,
    q: query.trim() || undefined,
    sport,
  });

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Venues"
        onBack={onBack}
        right={
          <Pressable
            onPress={onOpenFilters}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Open filters"
            style={styles.filterButton}
          >
            <Ionicons name="options" size={18} color={Colors.white} />
          </Pressable>
        }
      />

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={Colors.textPlaceholder} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search venues"
          placeholderTextColor={Colors.textPlaceholder}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {query !== '' && (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={Colors.textPlaceholder} />
          </Pressable>
        )}
      </View>

      {/* Sport chips */}
      <View>
        <FlatList
          horizontal
          data={sports ?? []}
          keyExtractor={(s) => s.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <FilterChip
              label={item.label}
              selected={sport === item.key}
              onPress={() => setSport(sport === item.key ? undefined : item.key)}
            />
          )}
        />
      </View>

      {/* Results */}
      {isLoading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : isError ? (
        <View style={styles.stateWrap}>
          <AppText variant="body" style={styles.stateText}>
            Couldn&apos;t load venues.
          </AppText>
          <Pressable onPress={() => refetch()} hitSlop={8}>
            <AppText variant="label" color={Colors.primary}>
              Try again
            </AppText>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={venues}
          keyExtractor={(v) => v.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.base }} />}
          ListEmptyComponent={
            <View style={styles.stateWrap}>
              <Ionicons name="telescope-outline" size={40} color={Colors.textPlaceholder} />
              <AppText variant="body" style={styles.stateText}>
                No venues match your search.{'\n'}Try different filters.
              </AppText>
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
  filterButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.card,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.base,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.heading,
  },
  chips: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
  },
  list: {
    paddingHorizontal: Spacing.lg,
  },
  stateWrap: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.xxxl * 2,
  },
  stateText: {
    textAlign: 'center',
  },
});
