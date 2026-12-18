import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Chip, SectionHeader } from '@/components/ui';
import type { AvailabilitySlot, Review, Venue } from '@/lib/api';
import { Colors, Spacing } from '@/theme';

import { FacilityCard } from './components/FacilityCard';
import { ImageCarousel } from './components/ImageCarousel';
import { MapPreview } from './components/MapPreview';
import { ReviewCard } from './components/ReviewCard';
import { StickyReserveBar } from './components/StickyReserveBar';
import { TimeSlot } from './components/TimeSlot';
import { VenueHeader } from './components/VenueHeader';

/** Amenity key -> display label + icon (server sends bare keys). */
const AMENITY_META: Record<string, { label: string; icon: ReactNode }> = {
  wifi: {
    label: 'Free High-Speed Wi-Fi',
    icon: <Ionicons name="wifi" size={22} color={Colors.teal} />,
  },
  showers: {
    label: 'Luxury Showers',
    icon: <MaterialCommunityIcons name="shower" size={24} color={Colors.teal} />,
  },
  cafe: {
    label: 'Sports Cafe',
    icon: <Ionicons name="cafe" size={22} color={Colors.teal} />,
  },
  parking: {
    label: 'Parking',
    icon: <MaterialCommunityIcons name="car" size={22} color={Colors.teal} />,
  },
  lighting: {
    label: 'Pro Lighting',
    icon: <Ionicons name="sunny" size={22} color={Colors.teal} />,
  },
};

function amenityMeta(key: string) {
  return (
    AMENITY_META[key] ?? {
      label: key.charAt(0).toUpperCase() + key.slice(1).split('_').join(' '),
      icon: <Ionicons name="checkmark-circle" size={22} color={Colors.teal} />,
    }
  );
}

function formatSlotTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/** Groups an array into fixed-size rows for grid layout. */
function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export interface VenueDetailsScreenProps {
  venue?: Venue;
  slots?: AvailabilitySlot[];
  reviews?: Review[];
  loading?: boolean;
  favorite?: boolean;
  sportLabel?: (key: string) => string;
  onToggleFavorite?: () => void;
  onBack?: () => void;
  onReserve?: (slotId?: string) => void;
}

export function VenueDetailsScreen({
  venue,
  slots = [],
  reviews = [],
  loading,
  favorite = false,
  sportLabel = (k) => k,
  onToggleFavorite,
  onBack,
  onReserve,
}: VenueDetailsScreenProps) {
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(undefined);

  if (loading || !venue) {
    return (
      <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
        <VenueHeader onBack={onBack} favorite={favorite} onFavorite={onToggleFavorite} />
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </LinearGradient>
    );
  }

  const selected = slots.find((s) => s.id === selectedSlot && s.status === 'available');
  const displayedSlots = slots.slice(0, 6);
  const reserveSlot = selected ?? slots.find((s) => s.status === 'available');

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <VenueHeader onBack={onBack} favorite={favorite} onFavorite={onToggleFavorite} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <ImageCarousel
          images={venue.photos.length > 0 ? venue.photos : [undefined, undefined, undefined]}
          verified={venue.verified}
        />

        <View style={styles.content}>
          {/* Title & score */}
          <View style={styles.titleRow}>
            <AppText variant="h2" style={styles.title}>
              {venue.name}
            </AppText>
            <Chip
              label={venue.rating.toFixed(1)}
              background={Colors.surfaceVioletSoft}
              color={Colors.primary}
              icon={<Ionicons name="star" size={15} color={Colors.primary} />}
            />
          </View>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={15} color={Colors.textBody} />
            <AppText variant="body">
              {[venue.address, venue.city].filter(Boolean).join(', ')}
            </AppText>
          </View>
          {venue.workingHours ? (
            <View style={styles.locationRow}>
              <Ionicons name="time-outline" size={15} color={Colors.textBody} />
              <AppText variant="body">Open {venue.workingHours.replace('-', ' – ')}</AppText>
            </View>
          ) : null}

          {/* Sports chips */}
          <View style={styles.chips}>
            {venue.sports.slice(0, 3).map((s) => (
              <Chip
                key={s}
                label={sportLabel(s)}
                background={Colors.mint}
                color={Colors.mintInk}
              />
            ))}
            {venue.sports.length > 3 ? <Chip label={`+${venue.sports.length - 3} More`} /> : null}
          </View>

          {/* Overview */}
          {venue.description ? (
            <View style={styles.section}>
              <AppText variant="h2">Overview</AppText>
              <AppText variant="paragraph">{venue.description}</AppText>
            </View>
          ) : null}

          {/* Available slots */}
          <View style={styles.section}>
            <SectionHeader title="Available Slots" actionLabel="View Calendar" />
            {displayedSlots.length === 0 ? (
              <AppText variant="body">No slots available for today.</AppText>
            ) : (
              <View style={styles.grid}>
                {chunk(displayedSlots, 2).map((row, ri) => (
                  <View key={ri} style={styles.gridRow}>
                    {row.map((slot) => (
                      <TimeSlot
                        key={slot.id}
                        time={formatSlotTime(slot.startTime)}
                        price={slot.status === 'available' ? `$${slot.price}` : undefined}
                        state={
                          slot.status !== 'available'
                            ? 'booked'
                            : slot.id === (selected?.id ?? reserveSlot?.id)
                              ? 'selected'
                              : 'available'
                        }
                        onPress={() => setSelectedSlot(slot.id)}
                      />
                    ))}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Facilities */}
          {venue.amenities.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="h2">Facilities</AppText>
              <View style={styles.grid}>
                {chunk(venue.amenities.map(amenityMeta), 2).map((row, ri) => (
                  <View key={ri} style={styles.gridRow}>
                    {row.map((f) => (
                      <FacilityCard key={f.label} label={f.label} icon={f.icon} />
                    ))}
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Location */}
          <View style={styles.section}>
            <AppText variant="h2">Location</AppText>
            <MapPreview />
          </View>

          {/* Reviews */}
          <View style={styles.section}>
            <SectionHeader title="Reviews" actionLabel={`See All (${venue.reviewCount})`} />
            {reviews.length === 0 ? (
              <AppText variant="body">No reviews yet.</AppText>
            ) : (
              reviews
                .slice(0, 2)
                .map((r) => (
                  <ReviewCard
                    key={r.id}
                    name={r.authorName}
                    rating={r.rating}
                    quote={r.text ? `"${r.text}"` : ''}
                  />
                ))
            )}
          </View>
        </View>
      </ScrollView>

      <StickyReserveBar
        price={`$${reserveSlot?.price ?? venue.priceFrom}`}
        total={reserveSlot ? `FROM ${formatSlotTime(reserveSlot.startTime)}` : 'SELECT A SLOT'}
        onReserve={() => onReserve?.(reserveSlot?.id)}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingBottom: 140,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.base,
  },
  title: {
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: -Spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  section: {
    gap: Spacing.base,
  },
  grid: {
    gap: Spacing.base,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
});
