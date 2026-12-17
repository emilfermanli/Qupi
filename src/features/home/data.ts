import type { Category } from './components/CategoryStrip';

const SPORT_ICONS: Record<string, Category['icon']> = {
  football: 'soccer',
  basketball: 'basketball',
  volleyball: 'volleyball',
  tennis: 'tennis-ball',
  padel: 'tennis',
  badminton: 'badminton',
  gym: 'dumbbell',
};

/** Icon for a server sport key (any casing). */
export function sportIcon(key: string): Category['icon'] {
  return SPORT_ICONS[key.toLowerCase()] ?? 'shape';
}

/** Trailing "More" tile appended after the API-driven sport categories. */
export const MORE_CATEGORY: Category = { key: 'more', label: 'More', icon: 'dots-horizontal' };
