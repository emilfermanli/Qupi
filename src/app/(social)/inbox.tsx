import { useRouter } from 'expo-router';

import { useConversations } from '@/features/inbox/api';
import { InboxScreen } from '@/features/inbox/InboxScreen';

export default function Inbox() {
  const router = useRouter();
  const { data: conversations } = useConversations();

  return (
    <InboxScreen
      conversations={conversations ?? []}
      onBack={() => router.back()}
      onOpenConversation={(id) => router.push({ pathname: '/chat', params: { id } })}
    />
  );
}
