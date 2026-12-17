import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import { MOCK_MEALS, type MealAnalysis } from '../data';

const MACROS = [
  { key: 'protein', label: 'Protein', color: Colors.mint },
  { key: 'carbs', label: 'Carbs', color: Colors.coral },
  { key: 'fat', label: 'Fat', color: Colors.violetTint },
] as const;

/** Photo → mock calorie estimate. Swap `analyze` for a real vision API later. */
export function CalorieScanner() {
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<MealAnalysis | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => clearTimeout(timer.current ?? undefined), []);

  const analyze = (uri: string) => {
    setPhotoUri(uri);
    setResult(null);
    setAnalyzing(true);
    // Mock inference latency; deterministic pick so the same photo repeats.
    const pick = MOCK_MEALS[uri.length % MOCK_MEALS.length];
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setAnalyzing(false);
      setResult(pick);
    }, 1400);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera unavailable', 'Allow camera access in Settings to scan meals.');
      return;
    }
    const shot = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!shot.canceled) analyze(shot.assets[0].uri);
  };

  const pickPhoto = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!picked.canceled) analyze(picked.assets[0].uri);
  };

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    setPhotoUri(undefined);
    setResult(null);
    setAnalyzing(false);
  };

  const totalMacros = result ? result.protein + result.carbs + result.fat : 0;

  return (
    <View style={styles.root}>
      {!photoUri ? (
        <>
          <View style={styles.introCard}>
            <View style={styles.introIcon}>
              <Ionicons name="restaurant-outline" size={26} color={Colors.mintInk} />
            </View>
            <AppText variant="bodyStrong">Snap your meal</AppText>
            <AppText variant="caption" style={styles.centerText}>
              Take a photo of your plate and get an instant calorie & macro estimate.
            </AppText>
          </View>

          <Pressable onPress={takePhoto} accessibilityRole="button" style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
            <Ionicons name="camera" size={18} color={Colors.white} />
            <AppText variant="button" color={Colors.white}>
              Take Photo
            </AppText>
          </Pressable>
          <Pressable onPress={pickPhoto} accessibilityRole="button" style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
            <Ionicons name="image-outline" size={18} color={Colors.primary} />
            <AppText variant="button" color={Colors.primary}>
              Choose from Library
            </AppText>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.photoWrap}>
            <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
            {analyzing && (
              <View style={styles.analyzingOverlay}>
                <ActivityIndicator color={Colors.white} />
                <AppText variant="label" color={Colors.white}>
                  Analyzing your meal…
                </AppText>
              </View>
            )}
          </View>

          {result && (
            <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <View style={styles.resultTitle}>
                  <AppText variant="bodyStrong">{result.name}</AppText>
                  <AppText variant="caption">
                    AI confidence {(result.confidence * 100).toFixed(0)}%
                  </AppText>
                </View>
                <View style={styles.kcalPill}>
                  <AppText variant="h3" color={Colors.white}>
                    {result.kcal}
                  </AppText>
                  <AppText variant="caption" color={Colors.white}>
                    kcal
                  </AppText>
                </View>
              </View>

              {MACROS.map((m) => {
                const grams = result[m.key];
                const share = totalMacros ? grams / totalMacros : 0;
                return (
                  <View key={m.key} style={styles.macroRow}>
                    <AppText variant="label" style={styles.macroLabel}>
                      {m.label}
                    </AppText>
                    <View style={styles.macroTrack}>
                      <View style={[styles.macroFill, { width: `${Math.round(share * 100)}%`, backgroundColor: m.color }]} />
                    </View>
                    <AppText variant="caption" style={styles.macroGrams}>
                      {grams} g
                    </AppText>
                  </View>
                );
              })}

              <AppText variant="caption" style={styles.disclaimer}>
                Estimates only — portion sizes vary. Not medical advice.
              </AppText>
            </View>
          )}

          <Pressable onPress={reset} accessibilityRole="button" style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
            <Ionicons name="refresh" size={18} color={Colors.primary} />
            <AppText variant="button" color={Colors.primary}>
              Scan Another Meal
            </AppText>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.base },
  introCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xxl,
  },
  introIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.mint,
  },
  centerText: { textAlign: 'center' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  photoWrap: { borderRadius: Radius.card, overflow: 'hidden' },
  photo: { width: '100%', height: 220 },
  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  resultCard: {
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.base,
  },
  resultTitle: { flex: 1, gap: 2 },
  kcalPill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
  },
  macroRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  macroLabel: { width: 64 },
  macroTrack: {
    flex: 1,
    height: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceVioletSoft,
    overflow: 'hidden',
  },
  macroFill: { height: '100%', borderRadius: Radius.pill },
  macroGrams: { width: 44, textAlign: 'right' },
  disclaimer: { textAlign: 'center', marginTop: Spacing.xs },
  pressed: { opacity: 0.85 },
});
