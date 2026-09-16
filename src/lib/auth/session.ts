import { cookies } from 'next/headers';
import { queryOne, execute } from '@/lib/db';
import { generateSecureToken } from './password';

export const SESSION_COOKIE_NAME = 'past_self_session';
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export function createSession(userId: string): string {
  const token = generateSecureToken(32);
  const id = `sess-${Date.now()}-${generateSecureToken(4)}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_MAX_AGE * 1000).toISOString();

  execute(
    `INSERT INTO sessions (id, user_id, token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`,
    [id, userId, token, expiresAt, now.toISOString()]
  );

  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE
  });

  return token;
}

export function validateSessionToken(token: string): AuthUser | null {
  if (!token) return null;

  const now = new Date().toISOString();
  const sessionRow = queryOne<{ user_id: string; expires_at: string }>(
    `SELECT user_id, expires_at FROM sessions WHERE token = ?`,
    [token]
  );

  if (!sessionRow) return null;

  if (sessionRow.expires_at <= now) {
    // Expired session: delete it
    execute(`DELETE FROM sessions WHERE token = ?`, [token]);
    return null;
  }

  const userRow = queryOne<{
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    created_at: string;
  }>(
    `SELECT id, name, email, avatar, created_at FROM users WHERE id = ?`,
    [sessionRow.user_id]
  );

  if (!userRow) return null;

  return {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    avatar: userRow.avatar || undefined,
    createdAt: userRow.created_at
  };
}

export function getCurrentUser(): AuthUser | null {
  try {
    const cookieStore = cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionToken) return null;
    return validateSessionToken(sessionToken);
  } catch {
    return null;
  }
}

export function invalidateCurrentSession(): void {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      execute(`DELETE FROM sessions WHERE token = ?`, [token]);
      cookieStore.delete(SESSION_COOKIE_NAME);
    }
  } catch {
    // Graceful error handling
  }
}

export function invalidateAllUserSessions(userId: string): void {
  execute(`DELETE FROM sessions WHERE user_id = ?`, [userId]);
}
