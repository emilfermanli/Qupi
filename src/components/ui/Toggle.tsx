import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius } from '@/theme';

export interface ToggleProps {
  value: boolean;
  onChange?: (next: boolean) => void;
}

const WIDTH = 44;
const HEIGHT = 24;
const KNOB = 20;

/** On/off switch matching the Figma facility toggles. */
export const Toggle = memo(function Toggle({ value, onChange }: ToggleProps) {
  return (
    <Pressable
      onPress={() => onChange?.(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      hitSlop={6}
      style={[styles.track, { backgroundColor: value ? Colors.green : Colors.divider }]}
    >
      <View
        style={[
          styles.knob,
          {
            borderColor: value ? Colors.white : '#D1D5DB',
            alignSelf: value ? 'flex-end' : 'flex-start',
          },
        ]}
      />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  track: {
    width: WIDTH,
    height: HEIGHT,
    borderRadius: Radius.pill,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
  },
});
