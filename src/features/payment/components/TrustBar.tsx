import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

/** Reassurance strip: secure payment + SSL encryption. */
export const TrustBar = memo(function TrustBar() {
  return (
    <View style={styles.bar}>
      <View style={styles.item}>
        <Ionicons name="shield-checkmark" size={14} color={Colors.badgeGreenInk} />
        <AppText variant="overline" color={Colors.badgeGreenInk}>
          Secure Payment
        </AppText>
      </View>

      <View style={styles.divider} />

      <View style={styles.item}>
        <Ionicons name="lock-closed" size={14} color={Colors.badgeGreenInk} />
        <AppText variant="overline" color={Colors.badgeGreenInk}>
          SSL Encrypted
        </AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceVioletSoft,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.xl,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.divider,
  },
});
