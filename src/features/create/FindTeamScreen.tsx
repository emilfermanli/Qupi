import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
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

import { AppText, ScreenHeader, SelectMenu, TextArea, TextField, Toggle } from '@/components/ui';
import { SPORTS_CATALOG } from '@/features/profile/sportsCatalog';
import { Colors, Radius, Spacing } from '@/theme';

const TEAM_SIZES = ['1x1', '2x2', '3x3'];

/** Hourly kick-off options, 06:00 → 23:00. */
const TIMES = Array.from({ length: 18 }, (_, i) => {
  const h = String(i + 6).padStart(2, '0');
  return { value: `${h}:00`, label: `${h}:00` };
});

/** Time ranges the poster can pick as "I'm free then" (multi-select). */
const AVAILABILITY_RANGES = ['06–09', '09–12', '12–15', '15–18', '18–21', '21–00'];

const SPORT_OPTIONS = SPORTS_CATALOG.map((s) => ({ value: s.key, label: s.label }));

export interface TeamRequestFormValues {
  title: string;
  sport: string;
  teamSize: string;
  time: string;
  location: string;
  photoUri?: string;
  availability: string[];
  description: string;
  contact: string;
  allowChat: boolean;
}

export interface FindTeamScreenProps {
  publishing?: boolean;
  onBack?: () => void;
  onPublish?: (values: TeamRequestFormValues) => void;
}

export function FindTeamScreen({ publishing, onBack, onPublish }: FindTeamScreenProps) {
  const [title, setTitle] = useState('');
  const [sport, setSport] = useState<string | undefined>(undefined);
  const [teamSize, setTeamSize] = useState('3x3');
  const [time, setTime] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [availability, setAvailability] = useState<string[]>([]);
  const [desc, setDesc] = useState('');
  const [contact, setContact] = useState('');
  const [allowChat, setAllowChat] = useState(true);

  const canSubmit = !!(title.trim() && sport && time && location.trim());

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  const toggleRange = (range: string) =>
    setAvailability((prev) =>
      prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range],
    );

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <View style={[styles.blob, styles.blobTop]} pointerEvents="none" />
      <View style={[styles.blob, styles.blobBottom]} pointerEvents="none" />

      <ScreenHeader wordmark onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          {/* Hero */}
          <View style={styles.hero}>
            <AppText variant="h2">Find a Team</AppText>
            <AppText variant="body">Challenge another squad to a match.</AppText>
          </View>

          {/* Title */}
          <TextField
            label="Title"
            placeholder="e.g. Friday night 3x3 challenge"
            value={title}
            onChangeText={setTitle}
            background={Colors.card}
            autoCapitalize="sentences"
          />

          {/* Sport type */}
          <SelectMenu
            label="Sport Type"
            value={sport}
            options={SPORT_OPTIONS}
            placeholder="Select a sport"
            onChange={setSport}
          />

          {/* Team size */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Team Size
            </AppText>
            <View style={styles.chips}>
              {TEAM_SIZES.map((size) => {
                const on = size === teamSize;
                return (
                  <Pressable
                    key={size}
                    onPress={() => setTeamSize(size)}
                    style={[styles.sizeChip, on ? styles.chipOn : styles.chipOff]}
                  >
                    <AppText variant="label" color={on ? Colors.mintInk : Colors.heading}>
                      {size}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Time */}
          <SelectMenu
            label="Time"
            value={time}
            options={TIMES}
            placeholder="Select a time"
            onChange={setTime}
          />

          {/* Location */}
          <TextField
            label="Location"
            placeholder="e.g. Urban Arena, Baku"
            value={location}
            onChangeText={setLocation}
            background={Colors.card}
            autoCapitalize="words"
            rightIcon={<Ionicons name="location-outline" size={18} color={Colors.textBody} />}
          />

          {/* Photo */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              Photo
            </AppText>
            {photoUri ? (
              <View style={styles.photoWrap}>
                <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
                <Pressable
                  onPress={() => setPhotoUri(undefined)}
                  accessibilityLabel="Remove photo"
                  style={styles.photoRemove}
                >
                  <Ionicons name="close" size={16} color={Colors.white} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={pickPhoto}
                accessibilityRole="button"
                accessibilityLabel="Add photo"
                style={({ pressed }) => [styles.photoPicker, pressed && styles.pressed]}
              >
                <Ionicons name="image-outline" size={28} color={Colors.primary} />
                <AppText variant="label" color={Colors.heading}>
                  Add a photo
                </AppText>
                <AppText variant="caption">Show your team or the venue</AppText>
              </Pressable>
            )}
          </View>

          {/* Availability */}
          <View style={styles.field}>
            <AppText variant="body" color={Colors.textBody} style={styles.label}>
              When Are You Free?
            </AppText>
            <View style={styles.chips}>
              {AVAILABILITY_RANGES.map((range) => {
                const on = availability.includes(range);
                return (
                  <Pressable
                    key={range}
                    onPress={() => toggleRange(range)}
                    style={[styles.rangeChip, on ? styles.chipOn : styles.chipOff]}
                  >
                    <AppText variant="label" color={on ? Colors.mintInk : Colors.heading}>
                      {range}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Description */}
          <TextArea
            label="Description"
            placeholder="Rules, vibe, skill level — anything the other team should know..."
            value={desc}
            onChangeText={setDesc}
            minHeight={110}
          />

          {/* Contact */}
          <TextField
            label="Contact"
            placeholder="+994 50 000 00 00"
            value={contact}
            onChangeText={setContact}
            background={Colors.card}
            keyboardType="phone-pad"
            rightIcon={<Ionicons name="call-outline" size={18} color={Colors.textBody} />}
          />

          {/* Allow chat toggle */}
          <View style={styles.toggleCard}>
            <View style={styles.toggleText}>
              <AppText variant="body" color={Colors.heading}>
                Allow Chat
              </AppText>
              <AppText variant="caption">Let other teams message you directly</AppText>
            </View>
            <Toggle value={allowChat} onChange={setAllowChat} />
          </View>

          {/* Submit */}
          <Pressable
            onPress={() =>
              !publishing &&
              canSubmit &&
              onPublish?.({
                title: title.trim(),
                sport: sport!,
                teamSize,
                time: time!,
                location: location.trim(),
                photoUri,
                availability,
                description: desc.trim(),
                contact: contact.trim(),
                allowChat,
              })
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.submit,
              !canSubmit && styles.submitDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="paper-plane" size={18} color={Colors.white} />
            <AppText variant="button" color={Colors.white}>
              Post Request
            </AppText>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  blob: { position: 'absolute', borderRadius: Radius.pill },
  blobTop: { top: -250, right: -120, width: 500, height: 500, backgroundColor: 'rgba(0,106,98,0.05)' },
  blobBottom: { bottom: -140, left: -200, width: 400, height: 400, backgroundColor: 'rgba(164,60,18,0.05)' },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  hero: { gap: Spacing.xs },
  field: { gap: Spacing.sm },
  label: { paddingHorizontal: Spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  sizeChip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderWidth: 1,
  },
  rangeChip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
  },
  chipOn: { backgroundColor: Colors.mint, borderColor: Colors.mint },
  chipOff: { backgroundColor: Colors.card, borderColor: Colors.divider },
  photoPicker: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xxl,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.divider,
    backgroundColor: Colors.card,
  },
  photoWrap: { borderRadius: Radius.card, overflow: 'hidden' },
  photo: { width: '100%', height: 180 },
  photoRemove: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.card,
    backgroundColor: Colors.surfaceLilac,
    padding: Spacing.xl,
  },
  toggleText: { gap: 2, flex: 1 },
  submit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    marginTop: Spacing.sm,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  submitDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
