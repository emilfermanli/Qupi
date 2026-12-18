import { useLocalSearchParams, useRouter } from 'expo-router';

import { usePost } from '@/features/community/api';
import { PostDetailsScreen } from '@/features/community/PostDetailsScreen';

export default function PostDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: post, isLoading } = usePost(id);

  // Read-only: the backend exposes no comment/like endpoints yet.
  return (
    <PostDetailsScreen
      post={post}
      comments={post?.comments}
      loading={isLoading}
      onBack={() => router.back()}
    />
  );
}
