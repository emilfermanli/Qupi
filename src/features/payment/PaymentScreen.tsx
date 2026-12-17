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

import { AppText, Checkbox, Divider, TextField } from '@/components/ui';
import { Colors, Spacing } from '@/theme';

import { ApplePayButton } from './components/ApplePayButton';
import { BookingSummaryCard } from './components/BookingSummaryCard';
import { PayBar } from './components/PayBar';
import { PaymentHeader } from './components/PaymentHeader';
import { TrustBar } from './components/TrustBar';

export interface PaymentCardDetails {
  holder: string;
  number: string;
  expiry: string;
  cvv: string;
  save: boolean;
}

export interface PaymentScreenProps {
  tag?: string;
  title?: string;
  date?: string;
  location?: string;
  total?: string;
  deposit?: string;
  paying?: boolean;
  onBack?: () => void;
  onPay?: (card: PaymentCardDetails) => void;
}

export function PaymentScreen({
  tag,
  title = '',
  date = '',
  location = '',
  total = '',
  deposit = '',
  paying,
  onBack,
  onPay,
}: PaymentScreenProps) {
  const [name, setName] = useState('');
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [saveCard, setSaveCard] = useState(false);

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <PaymentHeader onBack={onBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
        >
          {/* Title */}
          <View style={styles.title}>
            <AppText variant="h2">Secure Deposit</AppText>
            <AppText variant="body">
              Complete your booking for the upcoming match.
            </AppText>
          </View>

          <BookingSummaryCard
            tag={tag ?? 'BOOKING'}
            title={title}
            date={date}
            location={location}
            total={total}
            deposit={deposit}
          />

          {/* Payment methods */}
          <View style={styles.section}>
            <AppText variant="label" color={Colors.iconMuted}>
              PAYMENT METHOD
            </AppText>
            <ApplePayButton />
            <Divider label="OR PAY WITH CARD" />

            <View style={styles.form}>
              <TextField
                label="Cardholder Name"
                placeholder="John Doe"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
              <TextField
                label="Card Number"
                placeholder="0000 0000 0000 0000"
                value={card}
                onChangeText={setCard}
                keyboardType="number-pad"
                rightIcon={<Ionicons name="card-outline" size={20} color={Colors.iconMuted} />}
              />
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <TextField
                    label="Expiry Date"
                    placeholder="MM / YY"
                    value={expiry}
                    onChangeText={setExpiry}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.formCol}>
                  <TextField
                    label="CVV"
                    placeholder="•••"
                    value={cvv}
                    onChangeText={setCvv}
                    keyboardType="number-pad"
                    secure
                  />
                </View>
              </View>

              <Checkbox
                checked={saveCard}
                onChange={setSaveCard}
                label="Save card for future fan experiences"
              />
            </View>
          </View>

          <TrustBar />
        </ScrollView>
      </KeyboardAvoidingView>

      <PayBar
        amount={deposit}
        loading={paying}
        onPay={() => onPay?.({ holder: name, number: card, expiry, cvv, save: saveCard })}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  title: {
    gap: Spacing.md,
  },
  section: {
    gap: Spacing.base,
  },
  form: {
    gap: Spacing.base,
    marginTop: Spacing.xs,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  formCol: {
    flex: 1,
  },
});
