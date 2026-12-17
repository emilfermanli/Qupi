import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useCloseTicket, useCreateTicket, useSupportTickets } from '@/features/support/api';
import { SupportTicketsScreen } from '@/features/support/SupportTicketsScreen';
import { ApiError } from '@/lib/api';

export default function SupportTickets() {
  const router = useRouter();
  const { data: tickets } = useSupportTickets();
  const createTicket = useCreateTicket();
  const closeTicket = useCloseTicket();

  return (
    <SupportTicketsScreen
      tickets={tickets ?? []}
      submitting={createTicket.isPending}
      onBack={() => router.back()}
      onSubmit={(payload) =>
        createTicket.mutate(payload, {
          onSuccess: () => Alert.alert('Ticket sent', 'Our team will get back to you soon.'),
          onError: (e) =>
            Alert.alert(
              'Could not send',
              e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
            ),
        })
      }
      onCloseTicket={(id) =>
        Alert.alert('Close ticket', 'Are you sure you want to close this ticket?', [
          { text: 'Keep open', style: 'cancel' },
          { text: 'Close', style: 'destructive', onPress: () => closeTicket.mutate(id) },
        ])
      }
    />
  );
}
