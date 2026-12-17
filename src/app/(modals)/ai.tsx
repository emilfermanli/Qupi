import { useRouter } from 'expo-router';

import { AiAssistantScreen } from '@/features/ai/AiAssistantScreen';

export default function Ai() {
  const router = useRouter();
  return <AiAssistantScreen onClose={() => router.back()} />;
}
