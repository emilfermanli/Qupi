import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { usePaymentMethods } from '@/features/bookings/api';
import { useRegisterTournament, useTournament } from '@/features/community/api';
import { JoinTournamentScreen } from '@/features/community/JoinTournamentScreen';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function JoinTournament() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: tournament, isLoading } = useTournament(id);
  const { data: methods } = usePaymentMethods();
  const register = useRegisterTournament();

  const defaultMethod = methods?.find((m) => m.isDefault) ?? methods?.[0] ?? null;

  return (
    <JoinTournamentScreen
      tournament={tournament}
      defaultParticipantName={user?.name ?? ''}
      paymentMethod={defaultMethod}
      loading={isLoading}
      submitting={register.isPending}
      onBack={() => router.back()}
      onManageCards={() => router.push('/payment-methods')}
      onConfirm={(participantName) => {
        if (!id) return;
        register.mutate(
          { id, participants: [{ fullName: participantName }] },
          {
            onSuccess: () => {
              Alert.alert('Registered! 🏆', 'See you at the tournament.');
              router.back();
            },
            onError: (e) =>
              Alert.alert(
                'Registration failed',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        );
      }}
    />
  );
}
