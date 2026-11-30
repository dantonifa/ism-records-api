import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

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

          const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
          const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();

          if (!adminEmail || !adminPasswordHash) {
            return null;
          }

          const email = parsed.data.email.toLowerCase();
          const { password } = parsed.data;

          if (email !== adminEmail) {
            return null;
          }

          const passwordMatches = await bcrypt.compare(
            password,
            adminPasswordHash
          );
          if (!passwordMatches) {
            return null;
          }

          return {
            id: 'admin',
            name: 'Admin',
            email: adminEmail,
            role: 'admin',
          };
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
