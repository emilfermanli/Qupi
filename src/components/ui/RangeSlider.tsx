import { memo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native';

import { Colors, Radius } from '@/theme';

export interface RangeSliderProps {
  min: number;
  max: number;
  low: number;
  high: number;
  step?: number;
  onChange?: (low: number, high: number) => void;
}

const THUMB = 20;

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

/** Dual-thumb range slider driven by the RN touch responder. */
export const RangeSlider = memo(function RangeSlider({
  min,
  max,
  low,
  high,
  step = 1,
  onChange,
}: RangeSliderProps) {
  const [width, setWidth] = useState(0);
  const active = useRef<'low' | 'high'>('low');

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const valueAt = (x: number) => {
    const ratio = clamp(x / width, 0, 1);
    const raw = min + ratio * (max - min);
    return clamp(Math.round(raw / step) * step, min, max);
  };

  const grant = (e: GestureResponderEvent) => {
    if (width <= 0) return;
    const v = valueAt(e.nativeEvent.locationX);
    active.current = Math.abs(v - low) <= Math.abs(v - high) ? 'low' : 'high';
    move(e);
  };

  const move = (e: GestureResponderEvent) => {
    if (width <= 0) return;
    const v = valueAt(e.nativeEvent.locationX);
    if (active.current === 'low') {
      onChange?.(Math.min(v, high), high);
    } else {
      onChange?.(low, Math.max(v, low));
    }
  };

  const lowRatio = (low - min) / (max - min);
  const highRatio = (high - min) / (max - min);
  const lowX = clamp(lowRatio * width, 0, width);
  const highX = clamp(highRatio * width, 0, width);

  return (
    <View
      style={styles.hitArea}
      onLayout={onLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={grant}
      onResponderMove={move}
    >
      <View style={styles.trackBg} />
      <View style={[styles.trackFill, { left: lowX, width: Math.max(0, highX - lowX) }]} />
      <View style={[styles.thumb, { left: lowX - THUMB / 2 }]} />
      <View style={[styles.thumb, { left: highX - THUMB / 2 }]} />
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
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.violetTint,
  },
  trackFill: {
    position: 'absolute',
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: Radius.pill,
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
