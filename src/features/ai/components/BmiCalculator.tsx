import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, TextField } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

interface BmiBand {
  label: string;
  max: number; // exclusive upper bound
  color: string;
  ink: string;
  advice: string;
}

const BANDS: BmiBand[] = [
  { label: 'Underweight', max: 18.5, color: Colors.violetTint, ink: Colors.heading, advice: 'Add nutrient-dense calories and strength work to build healthy mass.' },
  { label: 'Normal', max: 25, color: Colors.mint, ink: Colors.mintInk, advice: 'Great zone — keep your current training and eating rhythm.' },
  { label: 'Overweight', max: 30, color: Colors.coral, ink: Colors.coralInk, advice: 'Lean on consistent cardio sessions and a small calorie deficit.' },
  { label: 'Obese', max: Infinity, color: Colors.danger, ink: Colors.white, advice: 'Start with low-impact sports (swimming, walking) and consider professional guidance.' },
];

/** Position of a BMI value along the 15–40 scale bar, clamped to 0–1. */
const scalePosition = (bmi: number) => Math.min(Math.max((bmi - 15) / 25, 0), 1);

export function BmiCalculator() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const h = parseFloat(height.replace(',', '.'));
  const w = parseFloat(weight.replace(',', '.'));
  const valid = h > 100 && h < 250 && w > 25 && w < 300;
  const bmi = valid ? w / (h / 100) ** 2 : null;
  const band = bmi ? BANDS.find((b) => bmi < b.max)! : null;

  // Healthy weight range for the entered height (BMI 18.5–24.9).
  const rangeLow = valid ? 18.5 * (h / 100) ** 2 : null;
  const rangeHigh = valid ? 24.9 * (h / 100) ** 2 : null;

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <View style={styles.col}>
          <TextField
            label="Height (cm)"
            placeholder="175"
            value={height}
            onChangeText={setHeight}
            keyboardType="decimal-pad"
            background={Colors.card}
          />
        </View>
        <View style={styles.col}>
          <TextField
            label="Weight (kg)"
            placeholder="72"
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            background={Colors.card}
          />
        </View>
      </View>

      {bmi && band ? (
        <View style={styles.resultCard}>
          <View style={styles.scoreRow}>
            <View>
              <AppText variant="caption">Your BMI</AppText>
              <AppText variant="h1" color={Colors.heading}>
                {bmi.toFixed(1)}
              </AppText>
            </View>
            <View style={[styles.bandPill, { backgroundColor: band.color }]}>
              <AppText variant="label" color={band.ink}>
                {band.label}
              </AppText>
            </View>
          </View>

          {/* Scale bar 15 → 40 with a marker at the user's value */}
          <View style={styles.scaleWrap}>
            <View style={styles.scaleTrack}>
              <View style={[styles.scaleSegment, { flex: 3.5, backgroundColor: Colors.violetTint }]} />
              <View style={[styles.scaleSegment, { flex: 6.5, backgroundColor: Colors.mint }]} />
              <View style={[styles.scaleSegment, { flex: 5, backgroundColor: Colors.coral }]} />
              <View style={[styles.scaleSegment, { flex: 10, backgroundColor: Colors.danger }]} />
            </View>
            <View style={[styles.marker, { left: `${scalePosition(bmi) * 100}%` }]} />
            <View style={styles.scaleLabels}>
              <AppText variant="caption">15</AppText>
              <AppText variant="caption">18.5</AppText>
              <AppText variant="caption">25</AppText>
              <AppText variant="caption">30</AppText>
              <AppText variant="caption">40</AppText>
            </View>
          </View>

          <AppText variant="body">{band.advice}</AppText>

          {rangeLow && rangeHigh && (
            <View style={styles.rangeRow}>
              <Ionicons name="fitness-outline" size={16} color={Colors.mintInk} />
              <AppText variant="caption">
                Healthy range for {h.toFixed(0)} cm: {rangeLow.toFixed(0)}–{rangeHigh.toFixed(0)} kg
              </AppText>
            </View>
          )}

          <AppText variant="caption" style={styles.disclaimer}>
            BMI ignores muscle mass — athletes may read high. Not medical advice.
          </AppText>
        </View>
      ) : (
        <View style={styles.placeholderCard}>
          <Ionicons name="body-outline" size={28} color={Colors.iconMuted} />
          <AppText variant="caption" style={styles.centerText}>
            Enter your height and weight to see your body mass index.
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.base },
  row: { flexDirection: 'row', gap: Spacing.base },
  col: { flex: 1 },
  resultCard: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
    gap: Spacing.base,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bandPill: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  scaleWrap: { gap: Spacing.xs },
  scaleTrack: {
    flexDirection: 'row',
    height: 10,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  scaleSegment: { height: '100%' },
  marker: {
    position: 'absolute',
    top: -3,
    width: 4,
    height: 16,
    borderRadius: 2,
    marginLeft: -2,
    backgroundColor: Colors.heading,
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.md,
  },
  disclaimer: { textAlign: 'center' },
  placeholderCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xxl,
  },
  centerText: { textAlign: 'center' },
});
