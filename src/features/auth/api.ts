import { api } from '@/lib/api';
import type { RevokeSessionPayload } from '@/lib/api';

/** Auth flows outside sign-in/sign-up (those live in AuthContext). Paths verified against Swagger. */

export function requestPasswordReset(identifier: string) {
  return api.post<void>('/auth/password-reset-requests', { identifier }, { anonymous: true });
}

export function resetPassword(payload: { identifier: string; code: string; password: string }) {
  return api.post<void>(
    '/auth/password-resets/confirm',
    { identifier: payload.identifier, code: payload.code, newPassword: payload.password },
    { anonymous: true },
  );
}

export function requestPhoneOtp(phone: string) {
  return api.post<void>('/auth/phone-verifications', { phone });
}

export function confirmPhoneOtp(payload: { phone: string; code: string }) {
  return api.post<void>('/auth/phone-verifications/confirm', payload);
}

/** Revoke a specific session, or all sessions except the current one. */
export function revokeSessions(payload: RevokeSessionPayload = { allOthers: true }) {
  return api.post<void>('/auth/sessions/revoke', payload);
}
