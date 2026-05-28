import { hash, compare } from 'bcryptjs';
import { COOKIE_NAME } from '@shared/const';
import type { Request, Response } from 'express';
import { SignJWT, jwtVerify } from 'jose';
import { authenticateUser as authenticateUserDB, getUserById as getUserByIdDB } from './storage-json';
import { ENV } from './_core/env';

const JWT_SECRET = new TextEncoder().encode(ENV.jwtSecret || 'media-hosting-secret-key');

export type SessionPayload = {
  userId: number;
  username: string;
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
  
  return token;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const verified = await jwtVerify(token, JWT_SECRET);
    return verified.payload as SessionPayload;
  } catch (error) {
    return null;
  }
}

export async function authenticateUser(username: string, password: string) {
  return authenticateUserDB(username, password);
}

export async function getUserFromSession(req: Request) {
  try {
    const cookies = req.headers.cookie || '';
    const cookieObj = parseCookies(cookies);
    const token = cookieObj[COOKIE_NAME];

    if (!token) {
      return null;
    }

    const payload = await verifySessionToken(token);
    if (!payload) {
      return null;
    }

    return getUserByIdDB(payload.userId);
  } catch (error) {
    return null;
  }
}

export function setSessionCookie(res: Response, token: string, secure: boolean = true): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: secure,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res: Response, secure: boolean = true): void {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: secure,
    sameSite: 'strict',
    path: '/',
  });
}

function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(';').forEach((cookie) => {
    const [name, value] = cookie.split('=');
    if (name && value) {
      cookies[name.trim()] = decodeURIComponent(value.trim());
    }
  });

  return cookies;
}
