import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Colors } from '@/theme';

const PALETTE = [
  Colors.primary,
  Colors.teal,
  Colors.coral,
  Colors.mint,
  Colors.badgeGreen,
];

export interface ConfettiProps {
  count?: number;
  /** Vertical band height the confetti scatters within. */
  height?: number;
}

/** Static decorative confetti scattered across the top of the screen. */
export function Confetti({ count = 40, height = 420 }: ConfettiProps) {
  const { width } = useWindowDimensions();

  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        // deterministic pseudo-random so pieces don't jump between renders
        const r = (n: number) => ((Math.sin(i * 999 + n) + 1) / 2);
        const size = 6 + r(1) * 8;
        return {
          left: r(2) * width,
          top: r(3) * height,
          size,
          color: PALETTE[i % PALETTE.length],
          radius: r(4) > 0.5 ? size / 2 : 2,
          rotate: `${Math.round(r(5) * 360)}deg`,
        };
      }),
    [count, height, width],
  );

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height }]}>
      {pieces.map((p, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            borderRadius: p.radius,
            backgroundColor: p.color,
            transform: [{ rotate: p.rotate }],
            opacity: 0.9,
          }}
        />
      ))}
    </View>
  );
}
