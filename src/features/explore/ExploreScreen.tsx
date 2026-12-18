import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppBottomNav } from '@/components/navigation/AppBottomNav';
import { Fab } from '@/components/navigation/Fab';
import { AppText, SearchBar, SectionHeader } from '@/components/ui';
import { sportIcon } from '@/features/home/data';
import { Colors, Spacing } from '@/theme';

import { CategoryTile } from './components/CategoryTile';
import { ExploreHeader } from './components/ExploreHeader';
import { FeatureCategoryCard } from './components/FeatureCategoryCard';
import { MoreCategoriesCard } from './components/MoreCategoriesCard';
import { TrendingVenueCard } from './components/TrendingVenueCard';

/** Sport category from GET /sports/categories. */
export interface ExploreCategory {
  key: string;
  label: string;
  /** venuesAvailable from the API. */
  count: number;
}

/** Icon puck palette cycled across the tile grid. */
const TILE_ACCENTS = [
  { background: Colors.mint, color: Colors.mintInk },
  { background: Colors.violetTint, color: Colors.primary },
  { background: Colors.peach, color: Colors.primary },
  { background: Colors.lime, color: Colors.green },
];

export interface TrendingVenueItem {
  id: string;
  title: string;
  location: string;
  rating: string;
  image?: string;
}

export interface ExploreScreenProps {
  categories?: ExploreCategory[];
  trending?: TrendingVenueItem | null;
  onOpenVenue?: (id: string) => void;
  onOpenFilters?: () => void;
  onSelectCategory?: (key: string) => void;
  onSeeAllVenues?: () => void;
  onOpenBookings?: () => void;
  onOpenNotifications?: () => void;
  onOpenMessages?: () => void;
}

export function ExploreScreen({
  categories = [],
  trending,
  onOpenVenue,
  onOpenFilters,
  onSelectCategory,
  onSeeAllVenues,
  onOpenBookings,
  onOpenNotifications,
  onOpenMessages,
}: ExploreScreenProps) {
  // First category headlines the grid; the rest fill 2-column rows.
  const [feature, ...tiles] = categories;
  const rows: ExploreCategory[][] = [];
  for (let i = 0; i < tiles.length; i += 2) rows.push(tiles.slice(i, i + 2));

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ExploreHeader
        onBookings={onOpenBookings}
        onNotifications={onOpenNotifications}
        onMessages={onOpenMessages}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Headline */}
        <View style={styles.headline}>
          <AppText variant="h2">What do you want to play?</AppText>
          <AppText variant="body">
            Choose a category to find available venues near you.
          </AppText>
        </View>

        {/* Search */}
        <SearchBar placeholder="Search venues, sports..." onFilter={onOpenFilters} />

        {/* Categories — driven by GET /sports/categories */}
        {feature ? (
          <View style={styles.grid}>
            <FeatureCategoryCard
              label={feature.label}
              availability={`${feature.count} Venues available`}
              icon={sportIcon(feature.key)}
              onPress={() => onSelectCategory?.(feature.key)}
            />

            {rows.map((row, ri) => (
              <View key={ri} style={styles.gridRow}>
                {row.map((cat, ci) => {
                  const accent = TILE_ACCENTS[(ri * 2 + ci) % TILE_ACCENTS.length];
                  return (
                    <CategoryTile
                      key={cat.key}
                      label={cat.label}
                      count={`${cat.count} Venues`}
                      icon={
                        <MaterialCommunityIcons
                          name={sportIcon(cat.key)}
                          size={20}
                          color={accent.color}
                        />
                      }
                      iconBackground={accent.background}
                      onPress={() => onSelectCategory?.(cat.key)}
                    />
                  );
                })}
              </View>
            ))}

            <MoreCategoriesCard />
          </View>
        ) : null}

        {/* Trending */}
        {trending ? (
          <View style={styles.section}>
            <SectionHeader title="Trending Now" actionLabel="See all" onActionPress={onSeeAllVenues} />
            <TrendingVenueCard
              title={trending.title}
              location={trending.location}
              rating={trending.rating}
              image={trending.image}
              tag="MOST BOOKED"
              onPress={() => onOpenVenue?.(trending.id)}
            />
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.fab} pointerEvents="box-none">
        <Fab size={56} icon="options" accessibilityLabel="Filters" onPress={onOpenFilters} />
      </View>

      <AppBottomNav />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  headline: {
    gap: Spacing.md,
  },
  grid: {
    gap: Spacing.base,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  section: {
    gap: Spacing.base,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: 90,
    alignItems: 'flex-end',
  },
});
