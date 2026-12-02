import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';
import { z } from 'zod';

import User from '../../../../models/User.js';
import { dbConnect } from '../../../../lib/db.js';

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

function getAuthSecret() {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    'dev-fallback-secret-change-in-prod';
  return new TextEncoder().encode(secret);
}

function safeEqual(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid email and password.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    let authenticatedUser = null;

    await dbConnect();
    const dbUser = await User.findOne({ email }).select('+password');

    if (dbUser && dbUser.password) {
      const matches =
        typeof dbUser.comparePassword === 'function'
          ? await dbUser.comparePassword(password)
          : await bcrypt.compare(password, dbUser.password);

      if (matches) {
        authenticatedUser = {
          id: String(dbUser._id),
          email: dbUser.email,
          name: dbUser.name || 'User',
          role: dbUser.role || 'admin',
        };
      }
    }

    if (!authenticatedUser) {
      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
      const adminPlainPassword = process.env.ADMIN_PASSWORD;

      const emailMatches = Boolean(adminEmail && email === adminEmail);
      const hashMatches = Boolean(
        emailMatches &&
        adminPasswordHash &&
        (await bcrypt.compare(password, adminPasswordHash))
      );
      const plainMatches = Boolean(
        emailMatches &&
        adminPlainPassword &&
        safeEqual(password, adminPlainPassword)
      );

      if (hashMatches || plainMatches) {
        authenticatedUser = {
          id: 'admin',
          email: adminEmail,
          name: 'Admin',
          role: 'admin',
        };
      }
    }

    if (!authenticatedUser) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = await new SignJWT({
      sub: authenticatedUser.id,
      email: authenticatedUser.email,
      name: authenticatedUser.name,
      role: authenticatedUser.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(getAuthSecret());

    const response = NextResponse.json({
      ok: true,
      user: authenticatedUser,
    });

    response.cookies.set('session_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error('Login route error:', error);
    return NextResponse.json({ error: 'Unable to sign in.' }, { status: 500 });
  }
}
