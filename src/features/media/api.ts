import { useMutation, useQuery } from '@tanstack/react-query';

import { api, isMockMode } from '@/lib/api';
import type {
  CompleteUploadPayload,
  CreateUploadIntentPayload,
  MediaStatus,
  UploadIntent,
  UploadKind,
} from '@/lib/api';

export interface UploadFile {
  /** Local file URI (e.g. from expo-image-picker). */
  uri: string;
  mimeType?: string;
  sizeBytes?: number;
}

/**
 * Full upload pipeline: signed intent → presigned PUT to storage → complete.
 * Resolves with the mediaId to reference in profile/review/post payloads.
 */
export async function uploadMedia(file: UploadFile, kind: UploadKind): Promise<string> {
  const contentType = file.mimeType ?? 'image/jpeg';

  // Live shape: `{ mediaId, storageKey, upload: { method, url, headers, expiresInSeconds } }`.
  const raw = await api.post<any>('/media/upload-intents', {
    kind,
    contentType,
    sizeBytes: file.sizeBytes,
  } satisfies CreateUploadIntentPayload);
  const intent: UploadIntent & { method: string } = {
    mediaId: raw?.mediaId ?? raw?.id,
    uploadUrl: raw?.upload?.url ?? raw?.uploadUrl,
    headers: raw?.upload?.headers ?? raw?.headers,
    method: raw?.upload?.method ?? 'PUT',
  };
  if (!intent.mediaId || (!isMockMode && !intent.uploadUrl)) {
    throw new Error('Upload could not be started. Please try again.');
  }

  // The presigned PUT goes straight to storage, not through the API client.
  // The mock server has no real storage behind its fake URL — skip the PUT there.
  if (!isMockMode) {
    const blob = await (await fetch(file.uri)).blob();
    const res = await fetch(intent.uploadUrl, {
      method: intent.method,
      headers: { 'Content-Type': contentType, ...intent.headers },
      body: blob,
    });
    if (!res.ok) {
      throw new Error(
        res.status === 404
          ? 'Photo storage is not available on the server yet. Please try again later.'
          : `Upload failed (${res.status})`,
      );
    }
  }

  await api.post<MediaStatus>(`/media/${intent.mediaId}/complete`, {
    sizeBytes: file.sizeBytes,
  } satisfies CompleteUploadPayload);

  return intent.mediaId;
}

export function useUploadMedia() {
  return useMutation({
    mutationFn: ({ file, kind }: { file: UploadFile; kind: UploadKind }) =>
      uploadMedia(file, kind),
  });
}

/** Processing status + public URL; poll while the backend transcodes/scans. */
export function useMediaStatus(mediaId: string | undefined) {
  return useQuery({
    queryKey: ['media', mediaId],
    queryFn: async (): Promise<MediaStatus> => {
      // Live shape: `{ id, kind, status: "PENDING" | "READY"…, url, contentType }`.
      const m = await api.get<any>(`/media/${mediaId}`);
      return { mediaId: m?.id ?? m?.mediaId ?? mediaId!, status: String(m?.status ?? ''), url: m?.url ?? undefined };
    },
    enabled: !!mediaId,
  });
}
