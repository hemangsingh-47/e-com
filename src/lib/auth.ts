import { cookies } from 'next/headers';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from './auth-edge';
import { getUserById } from './db';
import { hashPassword, verifyPassword } from './password';
import type { PublicUser } from './types';

export {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  hashPassword,
  verifyPassword,
};

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const session = await getSession();
  if (!session) return null;
  const user = await getUserById(session.userId);
  if (!user) return null;
  const { passwordHash: _ignored, ...publicUser } = user;
  void _ignored;
  return publicUser;
}

export async function requireAuthUser(): Promise<PublicUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthError('Authentication required', 401);
  }
  return user;
}

export async function requireAdminUser(): Promise<PublicUser> {
  const user = await requireAuthUser();
  if (user.role !== 'admin') {
    throw new AuthError('Admin privileges required', 403);
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}
