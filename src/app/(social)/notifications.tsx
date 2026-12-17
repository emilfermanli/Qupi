import { useRouter } from 'expo-router';
import { useState } from 'react';

import {
  useDeleteNotification,
  useNotifications,
  useUpdateNotification,
} from '@/features/notifications/api';
import { NotificationsScreen } from '@/features/notifications/NotificationsScreen';

export default function Notifications() {
  const router = useRouter();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data: notifications } = useNotifications(unreadOnly ? { unread: true } : {});
  const updateNotification = useUpdateNotification();
  const deleteNotification = useDeleteNotification();

  return (
    <NotificationsScreen
      notifications={notifications ?? []}
      onBack={() => router.back()}
      onFilterUnread={setUnreadOnly}
      onAction={(id, action) => updateNotification.mutate({ id, action })}
      onDelete={(id) => deleteNotification.mutate(id)}
    />
  );
}
