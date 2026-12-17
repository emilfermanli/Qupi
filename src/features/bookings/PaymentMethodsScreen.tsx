import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, ScreenHeader, TextField } from '@/components/ui';
import type { PaymentMethod } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

const BRAND_ICONS: Record<string, string> = {
  visa: 'credit-card-outline',
  mastercard: 'credit-card-multiple-outline',
};

export interface PaymentMethodsScreenProps {
  methods?: PaymentMethod[];
  loading?: boolean;
  adding?: boolean;
  onBack?: () => void;
  onAdd?: (payload: { last4: string; expiryMonth: number; expiryYear: number }) => void;
  onDelete?: (id: string) => void;
  onSetDefault?: (id: string) => void;
}

export function PaymentMethodsScreen({
  methods = [],
  loading,
  adding,
  onBack,
  onAdd,
  onDelete,
  onSetDefault,
}: PaymentMethodsScreenProps) {
  const insets = useSafeAreaInsets();
  const [showForm, setShowForm] = useState(false);
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');

  const handleAdd = () => {
    const digits = number.replace(/\s/g, '');
    const [mm, yy] = expiry.split('/').map((s) => Number(s.trim()));
    if (digits.length < 12 || !mm || !yy) {
      Alert.alert('Add card', 'Please enter a valid card number and expiry (MM/YY).');
      return;
    }
    onAdd?.({ last4: digits.slice(-4), expiryMonth: mm, expiryYear: 2000 + yy });
    setShowForm(false);
    setNumber('');
    setExpiry('');
  };

  const confirmDelete = (method: PaymentMethod) => {
    Alert.alert('Remove card', `Remove card ending in ${method.last4}?`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onDelete?.(method.id) },
    ]);
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Payment Methods" onBack={onBack} />

      {loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {methods.length === 0 && !showForm ? (
            <View style={styles.stateWrap}>
              <Ionicons name="card-outline" size={40} color={Colors.textPlaceholder} />
              <AppText variant="body" style={styles.stateText}>
                No saved cards yet.
              </AppText>
            </View>
          ) : (
            methods.map((m) => (
              <View key={m.id} style={styles.cardRow}>
                <View style={styles.brandIcon}>
                  <MaterialCommunityIcons
                    name={(BRAND_ICONS[m.brand] ?? 'credit-card-outline') as any}
                    size={22}
                    color={Colors.primary}
                  />
                </View>
                <View style={styles.cardInfo}>
                  <AppText variant="label" color={Colors.heading}>
                    {m.brand.toUpperCase()} •••• {m.last4}
                  </AppText>
                  <AppText variant="caption">
                    Expires {String(m.expiryMonth).padStart(2, '0')}/{m.expiryYear}
                  </AppText>
                </View>
                {m.isDefault ? (
                  <AppText variant="overline" color={Colors.green}>
                    DEFAULT
                  </AppText>
                ) : onSetDefault ? (
                  <Pressable onPress={() => onSetDefault(m.id)} hitSlop={8}>
                    <AppText variant="overline" color={Colors.primary}>
                      SET DEFAULT
                    </AppText>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => confirmDelete(m)} hitSlop={8} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                </Pressable>
              </View>
            ))
          )}

          {!onAdd ? null : showForm ? (
            <View style={styles.form}>
              <TextField
                label="Card number"
                placeholder="1234 5678 9012 3456"
                value={number}
                onChangeText={setNumber}
                keyboardType="number-pad"
              />
              <TextField
                label="Expiry (MM/YY)"
                placeholder="08/28"
                value={expiry}
                onChangeText={setExpiry}
                keyboardType="numbers-and-punctuation"
              />
              <Button label="Save card" onPress={handleAdd} loading={adding} />
              <Button label="Cancel" variant="outline" onPress={() => setShowForm(false)} />
            </View>
          ) : (
            <Button
              label="Add new card"
              icon={<Ionicons name="add" size={18} color={Colors.white} />}
              onPress={() => setShowForm(true)}
            />
          )}

          <View style={styles.trustRow}>
            <Ionicons name="lock-closed-outline" size={14} color={Colors.textBody} />
            <AppText variant="caption">Card details are stored securely by our payment provider.</AppText>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screen,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  stateWrap: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xxxl,
  },
  stateText: {
    textAlign: 'center',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceVioletSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  deleteBtn: {
    marginLeft: Spacing.sm,
  },
  form: {
    gap: Spacing.base,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.xl,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    justifyContent: 'center',
  },
});
