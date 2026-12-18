import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppBottomNav } from '@/components/navigation/AppBottomNav';
import { SearchBar, SectionHeader } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { CategoryStrip, type Category } from './components/CategoryStrip';
import { GreetingBlock } from './components/GreetingBlock';
import { HomeHeader } from './components/HomeHeader';
import { PlayerGroupCard } from './components/PlayerGroupCard';
import { VenueCard, VENUE_CARD_WIDTH } from './components/VenueCard';

export interface HomeVenueItem {
  id: string;
  name: string;
  meta: string;
  price: string;
  rating: string;
  image?: string;
}

export interface HomePlayerGroupItem {
  id: string;
  title: string;
  meta: string;
  accent: string;
}

export interface HomeScreenProps {
  userName?: string;
  location?: string;
  /** API-driven sport categories (from GET /home `sports`). */
  categories?: Category[];
  venues?: HomeVenueItem[];
  playerGroups?: HomePlayerGroupItem[];
  onOpenVenue?: (id: string) => void;
  onOpenFilters?: () => void;
  onSelectCategory?: (key: string) => void;
  onSeeAllVenues?: () => void;
  onOpenPlayerGroup?: (id: string) => void;
  onDiscoverGroups?: () => void;
  onOpenBookings?: () => void;
  onOpenNotifications?: () => void;
  onOpenMessages?: () => void;
}

export function HomeScreen({
  userName = '',
  location = '',
  categories = [],
  venues = [],
  playerGroups = [],
  onOpenVenue,
  onOpenFilters,
  onSelectCategory,
  onSeeAllVenues,
  onOpenPlayerGroup,
  onDiscoverGroups,
  onOpenBookings,
  onOpenNotifications,
  onOpenMessages,
}: HomeScreenProps) {
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <HomeHeader
        onBookings={onOpenBookings}
        onNotifications={onOpenNotifications}
        onMessages={onOpenMessages}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Greeting + search */}
        <View style={styles.block}>
          <GreetingBlock name={userName} location={location} />
          <SearchBar onFilter={onOpenFilters} />
        </View>

        {/* Category quick links */}
        {categories.length > 0 ? (
          <CategoryStrip
            categories={categories}
            activeKey={activeCategory ?? categories[0]?.key}
            onSelect={(key) => {
              setActiveCategory(key);
              onSelectCategory?.(key);
            }}
          />
        ) : null}

        {/* Nearby venues — horizontal carousel */}
        <View style={styles.sectionGapped}>
          <View style={styles.gutter}>
            <SectionHeader
              title="Nearby venues"
              actionLabel="See all"
              onActionPress={onSeeAllVenues}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={VENUE_CARD_WIDTH + Spacing.base}
            decelerationRate="fast"
            contentContainerStyle={styles.carousel}
          >
            {venues.map((v) => (
              <VenueCard
                key={v.id}
                name={v.name}
                meta={v.meta}
                price={v.price}
                rating={v.rating}
                image={v.image}
                onPress={() => onOpenVenue?.(v.id)}
                onBook={() => onOpenVenue?.(v.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Looking for players */}
        {playerGroups.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader
              title="Looking for players"
              actionLabel="Discover"
              onActionPress={onDiscoverGroups}
            />
            {playerGroups.map((g) => (
              <PlayerGroupCard
                key={g.id}
                title={g.title}
                meta={g.meta}
                accent={g.accent}
                onPress={() => onOpenPlayerGroup?.(g.id)}
                onJoin={() => onOpenPlayerGroup?.(g.id)}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>

      <AppBottomNav />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  block: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  sectionGapped: {
    gap: Spacing.base,
  },
  gutter: {
    paddingHorizontal: Spacing.lg,
  },
  carousel: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
});
