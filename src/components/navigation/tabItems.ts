import type { TabItem } from './BottomTabBar';

/** App-wide bottom navigation tabs, in display order. The centered `create`
 *  item is a prominent "+" that opens the create menu instead of a tab. */
export const TAB_ITEMS: TabItem[] = [
  // Icons are the FILLED Ionicons names; the bar renders `${icon}-outline`
  // for inactive tabs so every glyph pair has the same visual weight.
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'explore', label: 'Explore', icon: 'compass' },
  { key: 'create', label: 'Create', icon: 'add', primary: true },
  { key: 'community', label: 'Community', icon: 'people' },
  { key: 'profile', label: 'Profile', icon: 'person' },
];

/** Tab keys that route somewhere (create opens a modal menu). */
export const TAB_ROUTES: Partial<Record<string, string>> = {
  home: '/home',
  explore: '/explore',
  create: '/create',
  community: '/community',
  profile: '/profile',
};
