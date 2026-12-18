import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { useUploadMedia } from '@/features/media/api';
import { useUpdateProfile } from '@/features/profile/api';
import { EditProfileScreen } from '@/features/profile/EditProfileScreen';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function EditProfile() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const updateProfile = useUpdateProfile();
  const uploadMedia = useUploadMedia();
  const [pickedUri, setPickedUri] = useState<string | null>(null);

  const changePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    const asset = result.assets?.[0];
    if (result.canceled || !asset) return;

    setPickedUri(asset.uri);
    try {
      const mediaId = await uploadMedia.mutateAsync({
        file: { uri: asset.uri, mimeType: asset.mimeType, sizeBytes: asset.fileSize },
        kind: 'avatar',
      });
      const updated = await updateProfile.mutateAsync({ avatarMediaId: mediaId });
      // GET/PATCH profile responses carry no avatar URL — keep showing the picked photo.
      setUser({ ...updated, avatarUrl: updated.avatarUrl ?? asset.uri });
    } catch (e) {
      setPickedUri(null);
      Alert.alert(
        'Could not upload photo',
        e instanceof Error ? e.message : 'Something went wrong. Please try again.',
      );
    }
  };

  return (
    <EditProfileScreen
      initial={{
        name: user?.name ?? '',
        username: user?.username ? `@${user.username}` : '',
        phone: user?.phone ?? '',
        city: user?.city ?? '',
        email: user?.email ?? '',
        birthday: user?.birthday ?? '',
        bio: user?.bio ?? '',
      }}
      avatarUri={pickedUri ?? user?.avatarUrl}
      saving={updateProfile.isPending}
      onBack={() => router.back()}
      onChangePhoto={changePhoto}
      onSave={(values) =>
        updateProfile.mutate(
          {
            name: values.name,
            username: values.username.replace(/^@/, ''),
            phone: values.phone,
            city: values.city,
            email: values.email || undefined,
            birthday: values.birthday || undefined,
            bio: values.bio || undefined,
          },
          {
            onSuccess: (updated) => {
              // The profile payload has no avatar field — don't lose the current photo.
              setUser({ ...updated, avatarUrl: updated.avatarUrl ?? user?.avatarUrl });
              router.back();
            },
            onError: (e) =>
              Alert.alert(
                'Could not save',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        )
      }
    />
  );
}
