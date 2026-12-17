import { useRouter } from 'expo-router';

import { useMyTournaments } from '@/features/community/api';
import { MyActivityScreen } from '@/features/community/MyActivityScreen';

export default function MyTournaments() {
  const router = useRouter();
  const { data: tournaments, isLoading } = useMyTournaments();

  return (
    <MyActivityScreen
      title="My Tournaments"
      loading={isLoading}
      emptyText={'No tournaments yet.\nJoin one from the Community tab!'}
      items={(tournaments ?? []).map((t) => ({
        id: t.id,
        title: t.title,
        subtitle: `${t.venueName} • ${new Date(t.startTime).toLocaleDateString([], {
          month: 'short',
          day: 'numeric',
        })}`,
        status: t.status,
      }))}
      onBack={() => router.back()}
      onOpenItem={(id) => router.push({ pathname: '/tournament', params: { id } })}
    />
  );
}
