
import crypto from 'node:crypto';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import User from './models/User.js';
import { dbConnect } from './lib/db.js';

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

function safeEqual(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const parsed = credentialsSchema.safeParse(credentials);
          if (!parsed.success) {
            return null;
          }

          const email = parsed.data.email.toLowerCase();
          const { password } = parsed.data;

          await dbConnect();

          const dbUser = await User.findOne({ email }).select('+password');
          if (dbUser && dbUser.isActive !== false && dbUser.password) {
            const matches =
              typeof dbUser.comparePassword === 'function'
                ? await dbUser.comparePassword(password)
                : await bcrypt.compare(password, dbUser.password);

            if (matches) {
              return {
                id: String(dbUser._id),
                name: dbUser.name || 'User',
                email: dbUser.email,
                role: dbUser.role || 'staff',
              };
            }
          }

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
            return {
              id: 'admin',
              name: 'Admin',
              email: adminEmail,
              role: 'admin',
            };
          }
          console.log('AUTH DEBUG:', {
            hasAdminEmail: Boolean(adminEmail),
            emailMatches,
            hasPlainPass: Boolean(adminPlainPassword),
            plainMatches,
            hasHash: Boolean(adminPasswordHash),
            hashLength: adminPasswordHash?.length ?? 0,
            hashMatches,
            dbUserFound: Boolean(dbUser),
          });
          return null;
        } catch (error) {
          console.error('Auth authorize error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? '');
        session.user.role = String(token.role ?? 'staff');
      }
      return session;
    },
  },
});
