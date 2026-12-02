// lib/accountHandlers.js
import { z } from 'zod';
import User from '../models/User.js';
import { dbConnect } from './db.js';
import { readBody } from './requestBody.js';

const ROLES = ['admin', 'staff', 'teacher'];

const profileSchema = z
  .object({ name: z.string().trim().min(2).max(100) })
  .strict();

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(72),
  })
  .strict();

function failure(status, message) {
  return Response.json({ success: false, message }, { status });
}

function toAccount(user) {
  // Exclude sensitive credentials and internal flags from account responses.
  const identifier = user?._id ?? user?.id;
  return {
    id: identifier?.toString?.() ?? String(identifier),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function resolveQuery(queryOrDoc) {
  // Support both real Mongoose queries and test mocks returning a { lean } object.
  const resolved = await queryOrDoc;
  if (resolved && typeof resolved.lean === 'function') {
    return resolved.lean();
  }
  return resolved;
}

export function createAccountHandlers(authorize) {
  return {
    async get() {
      try {
        const auth = await authorize(ROLES);
        if (auth.response) return auth.response;
        return Response.json({ success: true, data: toAccount(auth.user) });
      } catch (error) {
        console.error('Unable to load account:', error?.name ?? 'Error');
        return failure(500, 'Unable to load your account.');
      }
    },

    async updateProfile(request) {
      try {
        const auth = await authorize(ROLES);
        if (auth.response) return auth.response;
        const input = await readBody(request);
        if (input.error) return failure(400, input.error);
        const parsed = profileSchema.safeParse(input.body);
        if (!parsed.success) {
          return failure(400, 'Name must be between 2 and 100 characters.');
        }
        await dbConnect();
        const targetId = auth.user?._id ?? auth.user?.id;
        const user = await resolveQuery(
          User.findByIdAndUpdate(
            targetId,
            { name: parsed.data.name },
            { new: true, runValidators: true }
          )
        );
        if (!user) return failure(404, 'Account not found.');
        return Response.json({
          success: true,
          data: toAccount(user),
          message: 'Name updated.',
        });
      } catch (error) {
        console.error('Unable to update account:', error?.name ?? 'Error');
        return failure(500, 'Unable to update your account.');
      }
    },

    async changePassword(request) {
      try {
        const auth = await authorize(ROLES);
        if (auth.response) return auth.response;
        const input = await readBody(request);
        if (input.error) return failure(400, input.error);
        const parsed = passwordSchema.safeParse(input.body);
        if (!parsed.success) {
          return failure(
            400,
            'New password must be between 8 and 72 characters.'
          );
        }
        const { currentPassword, newPassword } = parsed.data;
        if (Buffer.byteLength(newPassword, 'utf8') > 72) {
          return failure(400, 'New password is too long.');
        }
        await dbConnect();
        const targetId = auth.user?._id ?? auth.user?.id;
        const query = User.findById(targetId);
        const user =
          query && typeof query.select === 'function'
            ? await query.select('+password')
            : await query;
        if (!user) return failure(404, 'Account not found.');
        if (
          typeof user.comparePassword !== 'function' ||
          !(await user.comparePassword(currentPassword))
        ) {
          return failure(400, 'Current password is incorrect.');
        }
        user.password = newPassword;
        if (typeof user.save === 'function') {
          await user.save();
        }
        return Response.json({ success: true, message: 'Password changed.' });
      } catch (error) {
        console.error('Unable to change password:', error?.name ?? 'Error');
        return failure(500, 'Unable to change your password.');
      }
    },
  };
}
