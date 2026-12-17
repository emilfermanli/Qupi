import { memo, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native';

import { Colors, Radius } from '@/theme';

export interface SliderProps {
  min: number;
  max: number;
  value: number;
  step?: number;
  onChange?: (next: number) => void;
}

const THUMB = 20;

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

/** Single-value slider driven by the RN touch responder (no native deps). */
export const Slider = memo(function Slider({
  min,
  max,
  value,
  step = 1,
  onChange,
}: SliderProps) {
  const [width, setWidth] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const handle = (e: GestureResponderEvent) => {
    if (width <= 0) return;
    const ratio = clamp(e.nativeEvent.locationX / width, 0, 1);
    const raw = min + ratio * (max - min);
    const stepped = Math.round(raw / step) * step;
    onChange?.(clamp(stepped, min, max));
  };

  const ratio = (value - min) / (max - min);
  const thumbLeft = clamp(ratio * width, 0, width) - THUMB / 2;

  return (
    <View
      style={styles.hitArea}
      onLayout={onLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={handle}
      onResponderMove={handle}
    >
      <View style={styles.trackBg} />
      <View style={[styles.trackFill, { width: clamp(ratio * width, 0, width) }]} />
      <View style={[styles.thumb, { left: thumbLeft }]} />
    </View>
  );
});

const styles = StyleSheet.create({
  hitArea: {
    height: THUMB + 12,
    justifyContent: 'center',
  },
  trackBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.violetTint,
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
});
