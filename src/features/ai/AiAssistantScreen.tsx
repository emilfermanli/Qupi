import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, ScreenHeader, SegmentedTabs } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

import { BmiCalculator } from './components/BmiCalculator';
import { CalorieScanner } from './components/CalorieScanner';
import { WorkoutCoach } from './components/WorkoutCoach';

const TOOLS = [
  { key: 'calories', label: 'Calories' },
  { key: 'bmi', label: 'BMI' },
  { key: 'coach', label: 'Coach' },
];

const TOOL_INTRO: Record<string, string> = {
  calories: 'Point your camera at a plate — get calories and macros instantly.',
  bmi: 'Check your body mass index and healthy weight range.',
  coach: 'Sport-specific training plans tuned to your level.',
};

export interface AiAssistantScreenProps {
  onClose?: () => void;
}

export function AiAssistantScreen({ onClose }: AiAssistantScreenProps) {
  const [tool, setTool] = useState('calories');

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <View style={[styles.blob, styles.blobTop]} pointerEvents="none" />

      {/* Top inset comes from ScreenHeader itself. */}
      <SafeAreaView edges={['bottom']} style={styles.flex}>
        <ScreenHeader
          onClose={onClose}
          left={
            <View style={styles.headerLeft}>
              <View style={styles.aiBadge}>
                <Ionicons name="sparkles" size={18} color={Colors.white} />
              </View>
              <View>
                <AppText variant="h3">Qupi AI</AppText>
                <AppText variant="caption">Your training sidekick</AppText>
              </View>
            </View>
          }
        />

        {/* Tool switcher */}
        <View style={styles.tabsWrap}>
          <SegmentedTabs tabs={TOOLS} activeKey={tool} onChange={setTool} />
          <AppText variant="caption" style={styles.intro}>
            {TOOL_INTRO[tool]}
          </AppText>
        </View>

        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scroll}
          >
            {tool === 'calories' && <CalorieScanner />}
            {tool === 'bmi' && <BmiCalculator />}
            {tool === 'coach' && <WorkoutCoach />}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  blob: {
    position: 'absolute',
    borderRadius: Radius.pill,
  },
  blobTop: {
    top: -260,
    right: -140,
    width: 500,
    height: 500,
    backgroundColor: 'rgba(94,246,230,0.07)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  aiBadge: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  tabsWrap: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  intro: { paddingHorizontal: Spacing.xs },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
});
