import { useLocalSearchParams, useRouter } from 'expo-router';

import { ChatScreen } from '@/features/inbox/ChatScreen';
import { useConversations, useMessages, useSendMessage } from '@/features/inbox/api';

export default function Chat() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: conversations } = useConversations();
  const { data: messages } = useMessages(id);
  const sendMessage = useSendMessage(id);

  const conversation = conversations?.find((c) => c.id === id);

  return (
    <ChatScreen
      title={conversation?.title ?? conversation?.participants?.[0]?.name ?? 'Conversation'}
      messages={messages ?? []}
      sending={sendMessage.isPending}
      onBack={() => router.back()}
      onSend={(body) => sendMessage.mutate({ body })}
    />
  );
}
