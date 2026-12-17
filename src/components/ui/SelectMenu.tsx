import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/theme';

import { AppText } from './AppText';
import { SelectField } from './SelectField';

export interface SelectOption {
  value: string;
  label: string;
  /** Optional helper line under the option label. */
  description?: string;
}

export interface SelectMenuProps {
  label: string;
  value?: string;
  options: SelectOption[];
  placeholder?: string;
  onChange?: (value: string) => void;
}

/** Labeled select that opens a bottom-sheet list of options. */
export function SelectMenu({
  label,
  value,
  options,
  placeholder = 'Select…',
  onChange,
}: SelectMenuProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.value === value);

  return (
    <>
      <SelectField
        label={label}
        value={selected?.label ?? placeholder}
        placeholder={!selected}
        onPress={() => setOpen(true)}
      />

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, Spacing.xl) }]}>
          <AppText variant="label" color={Colors.heading} style={styles.sheetTitle}>
            {label}
          </AppText>
          {options.map((option) => {
            const active = option.value === value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  onChange?.(option.value);
                  setOpen(false);
                }}
                style={[styles.option, active && styles.optionActive]}
              >
                <View style={styles.optionText}>
                  <AppText variant="body" color={Colors.heading}>
                    {option.label}
                  </AppText>
                  {option.description ? (
                    <AppText variant="caption">{option.description}</AppText>
                  ) : null}
                </View>
                {active ? (
                  <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(35,16,67,0.35)',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.card,
    borderTopRightRadius: Radius.card,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  sheetTitle: {
    marginBottom: Spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.base,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  optionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceVioletSoft,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
});
