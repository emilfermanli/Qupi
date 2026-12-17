import { useRouter } from 'expo-router';

import { HelpSupportScreen } from '@/features/support/HelpSupportScreen';

export default function Help() {
  const router = useRouter();
  return (
    <HelpSupportScreen
      onBack={() => router.back()}
      onReportProblem={() => router.push('/support-tickets')}
    />
  );
}
