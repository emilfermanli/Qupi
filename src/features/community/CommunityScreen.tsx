import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppBottomNav } from '@/components/navigation/AppBottomNav';
import { AppText, Button, SegmentedTabs } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import type { Post } from '@/lib/api';

import { STORIES } from './data';
import { CommunityHeader } from './components/CommunityHeader';
import { OpenPlayCard, type OpenPlayItem } from './components/OpenPlayCard';
import { StoriesStrip, type Story } from './components/StoriesStrip';
import { StoryViewer } from './components/StoryViewer';
import { TournamentEventCard, type TournamentEvent } from './components/TournamentEventCard';
import { VenueNewsCard } from './components/VenueNewsCard';

const TOP_TABS = [
  { key: 'posts', label: 'Posts' },
  { key: 'tournaments', label: 'Tournaments' },
  { key: 'openplay', label: 'Open Play' },
];

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${Math.max(mins, 1)} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

/** "VENUE_NEWS" -> "Venue News"; plain GENERAL posts carry no badge. */
function postTypeLabel(type?: string): string | undefined {
  if (!type || type.toUpperCase() === 'GENERAL') return undefined;
  return type
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export interface CommunityScreenProps {
  posts?: Post[];
  tournaments?: TournamentEvent[];
  openPlay?: OpenPlayItem[];
  /** Static placeholder for now — the stories API will be added later. */
  stories?: Story[];
  onCreate?: () => void;
  onOpenPost?: (id: string) => void;
  onOpenTournament?: (id: string) => void;
  onOpenPlayerRequest?: (id: string) => void;
  onOpenBookings?: () => void;
  onOpenNotifications?: () => void;
  onOpenMessages?: () => void;
}

export function CommunityScreen({
  posts = [],
  tournaments = [],
  openPlay = [],
  stories = STORIES,
  onCreate,
  onOpenPost,
  onOpenTournament,
  onOpenPlayerRequest,
  onOpenBookings,
  onOpenNotifications,
  onOpenMessages,
}: CommunityScreenProps) {
  const [top, setTop] = useState('posts');
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const [seenStories, setSeenStories] = useState<Set<string>>(new Set());

  const storyList = stories.map((s) => (seenStories.has(s.id) ? { ...s, viewed: true } : s));

  const openStory = (index: number) => {
    setSeenStories((prev) => new Set(prev).add(stories[index].id));
    setStoryIndex(index);
  };

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <CommunityHeader
        onBookings={onOpenBookings}
        onNotifications={onOpenNotifications}
        onMessages={onOpenMessages}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        stickyHeaderIndices={[2]}
      >
        {/* Title + create */}
        <View style={styles.titleRow}>
          <AppText variant="h2">Community</AppText>
          <Button
            label="Create"
            size="sm"
            fullWidth={false}
            onPress={onCreate}
            icon={<Ionicons name="add" size={16} color={Colors.white} />}
          />
        </View>

        {/* Stories */}
        <StoriesStrip stories={storyList} onOpenStory={openStory} />

        {/* Top tabs (sticky) */}
        <View style={styles.tabsWrap}>
          <SegmentedTabs tabs={TOP_TABS} activeKey={top} onChange={setTop} />
        </View>

        {/* POSTS */}
        {top === 'posts' && (
          <>
            <View style={styles.feed}>
              {posts.length === 0 ? (
                <AppText variant="body" style={styles.emptyText}>
                  No posts yet — check back soon.
                </AppText>
              ) : (
                posts.map((p) => (
                  <VenueNewsCard
                    key={p.id}
                    venue={p.authorName}
                    time={timeAgo(p.createdAt)}
                    title={p.title ?? ''}
                    body={p.text}
                    badgeLabel={postTypeLabel(p.type)}
                    imageUrl={p.imageUrl}
                    likeCount={p.likeCount}
                    commentCount={p.commentCount}
                    onViewDetails={() => onOpenPost?.(p.id)}
                  />
                ))
              )}
            </View>
          </>
        )}

        {/* TOURNAMENTS */}
        {top === 'tournaments' && (
          <>
            <View style={styles.gutter}>
              <AppText variant="h2">Active Tournaments</AppText>
              <AppText variant="body">Join the community and show off your skills.</AppText>
            </View>
            <View style={styles.feed}>
              {tournaments.map((t) => (
                <TournamentEventCard key={t.id} event={t} onJoin={() => onOpenTournament?.(t.id)} />
              ))}
              {/* HostTournamentCard hidden — POST /tournaments has no backend endpoint yet. */}
            </View>
          </>
        )}

        {/* OPEN PLAY */}
        {top === 'openplay' && (
          <>
            <View style={styles.gutter}>
              <AppText variant="h2">Find your game</AppText>
              <AppText variant="body">
                Join a team short on players, or post that you&apos;re available.
              </AppText>
            </View>
            <View style={styles.feed}>
              {openPlay.map((i) => (
                <OpenPlayCard key={i.id} item={i} onAction={() => onOpenPlayerRequest?.(i.id)} />
              ))}
              <Button
                label="Post a Request"
                variant="outline"
                onPress={onCreate}
                icon={<Ionicons name="megaphone-outline" size={18} color={Colors.primary} />}
                style={styles.postCta}
              />
            </View>
          </>
        )}
      </ScrollView>

      <StoryViewer
        stories={storyList}
        initialIndex={storyIndex}
        onClose={() => setStoryIndex(null)}
      />

      <AppBottomNav />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingBottom: Spacing.xxxl,
    gap: Spacing.base,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.base,
  },
  tabsWrap: {
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  gutter: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
  },
  feed: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    gap: Spacing.base,
  },
  postCta: {
    marginTop: Spacing.sm,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
});
