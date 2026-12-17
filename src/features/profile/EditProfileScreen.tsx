import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Avatar, ScreenHeader, TextArea, TextField } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface EditProfileFormValues {
  name: string;
  username: string;
  phone: string;
  city: string;
  email: string;
  birthday: string;
  bio: string;
}

export interface EditProfileScreenProps {
  initial?: Partial<EditProfileFormValues>;
  /** Current avatar image (remote URL or local URI just picked). */
  avatarUri?: string;
  saving?: boolean;
  onBack?: () => void;
  onSave?: (values: EditProfileFormValues) => void;
  onChangePhoto?: () => void;
}

export function EditProfileScreen({
  initial,
  avatarUri,
  saving,
  onBack,
  onSave,
  onChangePhoto,
}: EditProfileScreenProps) {
  const [form, setForm] = useState<EditProfileFormValues>({
    name: initial?.name ?? '',
    username: initial?.username ?? '',
    phone: initial?.phone ?? '',
    city: initial?.city ?? '',
    email: initial?.email ?? '',
    birthday: initial?.birthday ?? '',
    bio: initial?.bio ?? '',
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      {/* Decorative blobs */}
      <View style={[styles.blob, styles.blobTop]} pointerEvents="none" />
      <View style={[styles.blob, styles.blobBottom]} pointerEvents="none" />

      <ScreenHeader
        title="Edit Profile"
        onBack={onBack}
        right={
          <Pressable onPress={onChangePhoto} style={styles.headerAction} accessibilityLabel="Camera">
            <Ionicons name="camera-outline" size={20} color={Colors.primary} />
          </Pressable>
        }
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
        >
          {/* Photo */}
          <View style={styles.photo}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatarRing}>
                <Avatar size={112} source={avatarUri} />
              </View>
              <Pressable onPress={onChangePhoto} style={styles.cameraBadge} accessibilityLabel="Change photo">
                <Ionicons name="camera" size={15} color={Colors.white} />
              </Pressable>
            </View>
            <Pressable onPress={onChangePhoto} hitSlop={8}>
              <AppText variant="body" color={Colors.primary} style={styles.changeLabel}>
                CHANGE PROFILE PHOTO
              </AppText>
            </Pressable>
          </View>

          {/* Fields */}
          <View style={styles.form}>
            <TextField
              label="Full Name"
              value={form.name}
              onChangeText={set('name')}
              background={Colors.card}
              autoCapitalize="words"
            />
            <TextField
              label="Username"
              value={form.username}
              onChangeText={set('username')}
              background={Colors.card}
            />
            {/* Phone/email changes go through verification flows the backend
                doesn't expose yet — PATCH /users/me/profile ignores them. */}
            <TextField
              label="Phone Number"
              value={form.phone}
              background={Colors.card}
              keyboardType="phone-pad"
              editable={false}
            />
            <TextField
              label="City"
              value={form.city}
              onChangeText={set('city')}
              background={Colors.card}
            />
            <TextField
              label="Email Address"
              value={form.email}
              background={Colors.card}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={false}
            />
            <TextField
              label="Birthday (Optional)"
              placeholder="DD / MM / YYYY"
              value={form.birthday}
              onChangeText={set('birthday')}
              background={Colors.card}
              rightIcon={<Ionicons name="calendar-outline" size={18} color={Colors.textBody} />}
            />
            <TextArea
              label="Bio"
              value={form.bio}
              onChangeText={set('bio')}
              minHeight={120}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Save */}
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Pressable
          onPress={() => !saving && onSave?.(form)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
        >
          <Ionicons name="checkmark" size={20} color={Colors.white} />
          <AppText variant="button" color={Colors.white}>
            Save Changes
          </AppText>
        </Pressable>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  blob: {
    position: 'absolute',
    width: 384,
    height: 384,
    borderRadius: Radius.pill,
  },
  blobTop: {
    top: -96,
    left: -96,
    backgroundColor: 'rgba(255,127,80,0.1)',
  },
  blobBottom: {
    bottom: -96,
    right: -96,
    backgroundColor: 'rgba(94,246,230,0.2)',
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceViolet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xxl,
  },
  photo: {
    alignItems: 'center',
    gap: Spacing.base,
  },
  avatarWrap: {
    width: 128,
    height: 128,
  },
  avatarRing: {
    width: 128,
    height: 128,
    borderRadius: Radius.pill,
    padding: 4,
    borderWidth: 2,
    borderColor: Colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 39,
    height: 39,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeLabel: {
    letterSpacing: 0.8,
  },
  form: {
    gap: Spacing.base,
  },
  footer: {
    backgroundColor: Colors.overlayWhite,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
