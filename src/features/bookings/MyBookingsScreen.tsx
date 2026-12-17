import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, ScreenHeader, SegmentedTabs } from '@/components/ui';
import type { Booking, BookingStatus } from '@/lib/api';
import { Colors, Spacing } from '@/theme';

import { useBookings } from './api';
import { BookingCard } from './components/BookingCard';

const TABS = [
  { key: 'confirmed', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
] as const;

export interface MyBookingsScreenProps {
  onBack?: () => void;
  onOpenBooking?: (booking: Booking) => void;
  onExplore?: () => void;
}

export function MyBookingsScreen({ onBack, onOpenBooking, onExplore }: MyBookingsScreenProps) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<BookingStatus>('confirmed');
  const { data: bookings, isLoading } = useBookings(tab);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="My Bookings" onBack={onBack} />

      <View style={styles.tabs}>
        <SegmentedTabs
          tabs={TABS.map((t) => ({ key: t.key, label: t.label }))}
          activeKey={tab}
          onChange={(key) => setTab(key as BookingStatus)}
        />
      </View>

      {isLoading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(b) => b.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.base }} />}
          ListEmptyComponent={
            <View style={styles.stateWrap}>
              <Ionicons name="calendar-outline" size={40} color={Colors.textPlaceholder} />
              <AppText variant="body" style={styles.stateText}>
                {tab === 'confirmed'
                  ? "No upcoming bookings.\nFind a venue and book your next game!"
                  : tab === 'completed'
                    ? 'No completed bookings yet.'
                    : 'No cancelled bookings.'}
              </AppText>
              {tab === 'confirmed' ? (
                <Button label="Explore venues" size="sm" fullWidth={false} onPress={onExplore} />
              ) : null}
            </View>
          }
          renderItem={({ item }) => (
            <BookingCard booking={item} onPress={() => onOpenBooking?.(item)} />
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
  tabs: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.base,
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
});
