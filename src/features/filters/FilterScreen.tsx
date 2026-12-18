import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  Button,
  FilterChip,
  RangeSlider,
  Slider,
  ScreenHeader,
} from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { FacilityToggleRow } from './components/FacilityToggleRow';
import { QuickSummaryCard } from './components/QuickSummaryCard';

type MCIName = keyof typeof MaterialCommunityIcons.glyphMap;
type IoniconName = keyof typeof Ionicons.glyphMap;

const SPORTS: { key: string; label: string; icon: MCIName }[] = [
  { key: 'basketball', label: 'Basketball', icon: 'basketball' },
  { key: 'football', label: 'Football', icon: 'soccer' },
  { key: 'tennis', label: 'Tennis', icon: 'tennis' },
  { key: 'swimming', label: 'Swimming', icon: 'swim' },
  { key: 'gym', label: 'Gym', icon: 'dumbbell' },
  { key: 'volleyball', label: 'Volleyball', icon: 'volleyball' },
];

const FACILITIES: { key: string; label: string; icon: IoniconName }[] = [
  { key: 'parking', label: 'Free Parking', icon: 'car' },
  { key: 'lighting', label: 'Night Lighting', icon: 'moon' },
  { key: 'showers', label: 'Showers & Lockers', icon: 'water' },
  { key: 'cafe', label: 'Cafeteria / Snacks', icon: 'cafe' },
];

const AVAILABILITY = ['Today', 'Tomorrow', 'This Weekend', 'Next 7 Days'];

function SliderCard({
  title,
  value,
  minLabel,
  maxLabel,
  children,
}: {
  title: string;
  value: string;
  minLabel: string;
  maxLabel: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.sliderCard}>
      <View style={styles.sliderHead}>
        <AppText variant="body" color={Colors.heading}>
          {title}
        </AppText>
        <AppText variant="label" color={Colors.primary}>
          {value}
        </AppText>
      </View>
      {children}
      <View style={styles.sliderScale}>
        <AppText variant="overline">{minLabel}</AppText>
        <AppText variant="overline">{maxLabel}</AppText>
      </View>
    </View>
  );
}

export interface AppliedFilters {
  sports: string[];
  maxDistance: number;
  minPrice: number;
  maxPrice: number;
  amenities: string[];
  availability: string;
}

/** Slider bounds — a value sitting on a bound means "no limit" for that side. */
export const PRICE_BOUNDS = { min: 0, max: 200 } as const;

export interface FilterScreenProps {
  /** Sports that actually have venues (GET /sports/categories); falls back to the static list. */
  sportOptions?: { key: string; label: string }[];
  onClose?: () => void;
  onApply?: (filters: AppliedFilters) => void;
}

export function FilterScreen({ sportOptions, onClose, onApply }: FilterScreenProps) {
  const sportChoices = sportOptions?.length
    ? sportOptions.map((o) => ({
        key: o.key,
        label: o.label,
        icon: SPORTS.find((s) => s.key === o.key)?.icon ?? ('trophy-outline' as MCIName),
      }))
    : SPORTS;
  // Nothing pre-selected: an untouched filter sheet must not hide venues.
  const [sports, setSports] = useState<Set<string>>(new Set());
  const [distance, setDistance] = useState(15);
  const [price, setPrice] = useState<[number, number]>([PRICE_BOUNDS.min, PRICE_BOUNDS.max]);
  const [facilities, setFacilities] = useState<Record<string, boolean>>({
    parking: false,
    lighting: false,
    showers: false,
    cafe: false,
  });
  const [availability, setAvailability] = useState('Today');

  const toggleSport = (key: string) =>
    setSports((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const reset = () => {
    setSports(new Set());
    setDistance(15);
    setPrice([PRICE_BOUNDS.min, PRICE_BOUNDS.max]);
    setFacilities({ parking: false, lighting: false, showers: false, cafe: false });
    setAvailability('Today');
  };

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <ScreenHeader
        title="Filters"
        onClose={onClose}
        left={
          <Pressable onPress={reset} hitSlop={8} accessibilityRole="button" accessibilityLabel="Reset filters">
            <AppText variant="label" color={Colors.primary}>
              Reset
            </AppText>
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Sport type */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <AppText variant="h2">Sport Type</AppText>
            <AppText variant="overline">Select multiple</AppText>
          </View>
          <View style={styles.wrap}>
            {sportChoices.map((s) => {
              const selected = sports.has(s.key);
              return (
                <FilterChip
                  key={s.key}
                  label={s.label}
                  selected={selected}
                  onPress={() => toggleSport(s.key)}
                  icon={
                    <MaterialCommunityIcons
                      name={s.icon}
                      size={17}
                      color={selected ? Colors.white : Colors.textBody}
                    />
                  }
                />
              );
            })}
          </View>
        </View>

        {/* Distance */}
        <SliderCard title="Distance" value={`${distance} km`} minLabel="1 km" maxLabel="50 km">
          <Slider min={1} max={50} value={distance} onChange={setDistance} />
        </SliderCard>

        {/* Price range */}
        <SliderCard
          title="Price Range"
          value={`$${price[0]} - $${price[1]}`}
          minLabel="$0"
          maxLabel="$200+"
        >
          <RangeSlider
            min={0}
            max={200}
            low={price[0]}
            high={price[1]}
            step={5}
            onChange={(low, high) => setPrice([low, high])}
          />
        </SliderCard>

        {/* Facilities */}
        <View style={styles.section}>
          <AppText variant="h2">Facilities &amp; Amenities</AppText>
          <View style={styles.facilities}>
            {FACILITIES.map((f) => (
              <FacilityToggleRow
                key={f.key}
                label={f.label}
                value={facilities[f.key]}
                onChange={(v) => setFacilities((prev) => ({ ...prev, [f.key]: v }))}
                icon={<Ionicons name={f.icon} size={18} color={Colors.mintInk} />}
              />
            ))}
          </View>
        </View>

        {/* Availability */}
        <View style={styles.section}>
          <AppText variant="h2">Availability</AppText>
          <View style={styles.wrap}>
            {AVAILABILITY.map((a) => (
              <FilterChip
                key={a}
                label={a}
                variant="soft"
                selected={availability === a}
                onPress={() => setAvailability(a)}
              />
            ))}
          </View>
        </View>

        <QuickSummaryCard
          message={'"We found 24 courts matching your criteria today!"'}
          hint="Most popular: Downtown Arena"
        />
      </ScrollView>

      {/* Fixed bottom */}
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Button
          label="Show Results"
          onPress={() =>
            onApply?.({
              sports: [...sports],
              maxDistance: distance,
              minPrice: price[0],
              maxPrice: price[1],
              amenities: Object.keys(facilities).filter((k) => facilities[k]),
              availability,
            })
          }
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
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.base,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  sliderCard: {
    borderRadius: 48,
    backgroundColor: Colors.card,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  sliderHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sliderScale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  facilities: {
    gap: Spacing.md,
  },
  footer: {
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
});
