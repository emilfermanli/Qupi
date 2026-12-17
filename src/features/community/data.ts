import { Colors } from '@/theme';

import type { OpenPlayItem } from './components/OpenPlayCard';
import type { Story } from './components/StoriesStrip';
import type { TournamentEvent } from './components/TournamentEventCard';

/** Mock Instagram-style stories shown above the community feed. */
export const STORIES: Story[] = [
  {
    id: 's1',
    user: { name: 'FC Thunder', avatar: 'https://i.pravatar.cc/150?img=12' },
    items: [
      { id: 's1a', image: 'https://picsum.photos/seed/qupi-thunder-1/720/1280', postedAt: '2026-07-15T18:00:00Z' },
      { id: 's1b', image: 'https://picsum.photos/seed/qupi-thunder-2/720/1280', postedAt: '2026-07-15T18:05:00Z' },
    ],
  },
  {
    id: 's2',
    user: { name: 'Urban Arena', avatar: 'https://i.pravatar.cc/150?img=33' },
    items: [
      { id: 's2a', image: 'https://picsum.photos/seed/qupi-arena-1/720/1280', postedAt: '2026-07-15T15:30:00Z' },
    ],
  },
  {
    id: 's3',
    user: { name: 'Kamran H.', avatar: 'https://i.pravatar.cc/150?img=15' },
    items: [
      { id: 's3a', image: 'https://picsum.photos/seed/qupi-kamran-1/720/1280', postedAt: '2026-07-15T12:10:00Z' },
      { id: 's3b', image: 'https://picsum.photos/seed/qupi-kamran-2/720/1280', postedAt: '2026-07-15T12:12:00Z' },
      { id: 's3c', image: 'https://picsum.photos/seed/qupi-kamran-3/720/1280', postedAt: '2026-07-15T12:15:00Z' },
    ],
  },
  {
    id: 's4',
    user: { name: 'Padel Crew', avatar: 'https://i.pravatar.cc/150?img=47' },
    items: [
      { id: 's4a', image: 'https://picsum.photos/seed/qupi-padel-1/720/1280', postedAt: '2026-07-15T09:40:00Z' },
    ],
  },
  {
    id: 's5',
    user: { name: 'Hoop Masters', avatar: 'https://i.pravatar.cc/150?img=68' },
    items: [
      { id: 's5a', image: 'https://picsum.photos/seed/qupi-hoops-1/720/1280', postedAt: '2026-07-14T20:00:00Z' },
    ],
    viewed: true,
  },
  {
    id: 's6',
    user: { name: 'Riverside Club', avatar: 'https://i.pravatar.cc/150?img=25' },
    items: [
      { id: 's6a', image: 'https://picsum.photos/seed/qupi-river-1/720/1280', postedAt: '2026-07-14T17:20:00Z' },
    ],
    viewed: true,
  },
];

export const TOURNAMENTS: TournamentEvent[] = [
  {
    id: 'golden-goal',
    sport: 'FOOTBALL',
    sportBg: 'rgba(25,190,34,0.9)',
    sportColor: Colors.badgeGreenInk,
    title: 'Golden Goal Cup',
    location: 'Arena One, Downtown',
    date: 'Oct 24, 08:00 PM',
    price: '$20/Team',
    prize: '$500 Prize Pool',
    joined: '12/16 Joined',
    trending: true,
  },
  {
    id: 'hoop-masters',
    sport: 'BASKETBALL',
    sportBg: 'rgba(94,246,230,0.9)',
    sportColor: Colors.mintInk,
    title: 'Hoop Masters Invitational',
    location: 'Skyline Court, Uptown',
    date: 'Oct 26, 06:30 PM',
    price: 'Free Entry',
    prize: 'Gear & Medals',
    joined: '8/10 Joined',
  },
  {
    id: 'ace-singles',
    sport: 'TENNIS',
    sportBg: 'rgba(76,227,70,0.9)',
    sportColor: '#005306',
    title: 'Ace Singles Series',
    location: 'Riverside Club',
    date: 'Oct 29, 09:00 AM',
    price: '$15/Player',
    prize: '$200 Prize',
    joined: '4/16 Joined',
  },
  {
    id: 'pixel-strike',
    sport: 'E-SPORTS',
    sportBg: 'rgba(255,127,80,0.9)',
    sportColor: Colors.coralInk,
    title: 'Pixel Strike Open',
    location: 'Tech Hub Arena',
    date: 'Nov 2, 05:00 PM',
    price: '$10/Entry',
    prize: '$1000 Pool',
    joined: '32/32 Full',
    full: true,
  },
  {
    id: 'sunset-smash',
    sport: 'VOLLEYBALL',
    sportBg: 'rgba(58,220,204,0.9)',
    sportColor: '#005049',
    title: 'Sunset Smash 2024',
    location: 'Pacific Shores',
    date: 'Nov 5, 03:00 PM',
    price: '$30/Team',
    prize: '$300 + Trophy',
    joined: '6/12 Joined',
  },
];

export const OPEN_PLAY: OpenPlayItem[] = [
  {
    id: 'fc-thunder',
    type: 'needPlayers',
    name: 'FC Thunder',
    sport: 'Football',
    sportIcon: 'soccer',
    level: 'Intermediate',
    when: 'Sat, 6:00 PM',
    location: 'Arena One, Downtown',
    positions: ['Goalkeeper', 'Striker'],
    note: 'Friendly 7-a-side, need 2 more to complete the squad. Bring your A-game!',
  },
  {
    id: 'jalal-fa',
    type: 'needTeam',
    name: 'Jalal Aliyev',
    sport: 'Football',
    sportIcon: 'soccer',
    level: 'Advanced',
    when: 'Weekends',
    location: 'Baku, Azerbaijan',
    note: 'Attacking midfielder looking for a regular team for weekend matches.',
  },
  {
    id: 'downtown-hoops',
    type: 'needPlayers',
    name: 'Downtown Hoops',
    sport: 'Basketball',
    sportIcon: 'basketball',
    level: 'Casual',
    when: 'Tomorrow, 8:00 PM',
    location: 'Skyline Court',
    positions: ['Point Guard'],
    note: '3v3 pickup run, one spot left. Chill vibes, all levels welcome.',
  },
  {
    id: 'nigar-fa',
    type: 'needTeam',
    name: 'Nigar M.',
    sport: 'Volleyball',
    sportIcon: 'volleyball',
    level: 'Intermediate',
    when: 'Weekday evenings',
    location: 'Pacific Shores',
    note: 'Setter available for a mixed team — looking for something competitive.',
  },
];
