import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useCreateTeamRequest } from '@/features/community/api';
import { FindTeamScreen } from '@/features/create/FindTeamScreen';
import { ApiError } from '@/lib/api';

export default function NewTeamRequest() {
  const router = useRouter();
  const createRequest = useCreateTeamRequest();

  return (
    <FindTeamScreen
      publishing={createRequest.isPending}
      onBack={() => router.back()}
      onPublish={(values) =>
        createRequest.mutate(
          {
            title: values.title,
            sport: values.sport,
            teamSize: values.teamSize,
            time: values.time,
            location: values.location,
            photoUri: values.photoUri,
            availability: values.availability,
            description: values.description || undefined,
            contact: values.contact || undefined,
            allowChat: values.allowChat,
          },
          {
            onSuccess: () => router.replace('/community'),
            onError: (e) =>
              Alert.alert(
                'Could not publish',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        )
      }
    />
  );
}
