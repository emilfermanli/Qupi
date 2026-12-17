import { MaterialCommunityIcons } from '@expo/vector-icons';

import { Colors } from '@/theme';

type MCIName = keyof typeof MaterialCommunityIcons.glyphMap;

export interface Sport {
  key: string;
  label: string;
  icon: MCIName;
  /** Soft background for the icon puck. */
  tint: string;
  /** Icon color on the puck. */
  ink: string;
}

/** Master list of sports used by the Favorite Sports & Skills screens. */
export const SPORTS_CATALOG: Sport[] = [
  { key: 'football', label: 'Football', icon: 'soccer', tint: Colors.coral, ink: Colors.coralInk },
  { key: 'basketball', label: 'Basketball', icon: 'basketball', tint: Colors.violetTint, ink: Colors.primary },
  { key: 'tennis', label: 'Tennis', icon: 'tennis', tint: Colors.mint, ink: Colors.mintInk },
  { key: 'padel', label: 'Padel', icon: 'racquetball', tint: Colors.peach, ink: Colors.primary },
  { key: 'volleyball', label: 'Volleyball', icon: 'volleyball', tint: Colors.lime, ink: Colors.green },
  { key: 'swimming', label: 'Swimming', icon: 'swim', tint: Colors.mint, ink: Colors.mintInk },
  { key: 'gym', label: 'Gym', icon: 'dumbbell', tint: Colors.violetTint, ink: Colors.primary },
  { key: 'badminton', label: 'Badminton', icon: 'badminton', tint: Colors.peach, ink: Colors.primary },
  { key: 'tabletennis', label: 'Table Tennis', icon: 'table-tennis', tint: Colors.lime, ink: Colors.green },
  { key: 'running', label: 'Running', icon: 'run', tint: Colors.coral, ink: Colors.coralInk },
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Pro'] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];
