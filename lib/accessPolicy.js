import mongoose from 'mongoose';

export function createAuthorization(getSession, connect, findUser) {
  return async function authorize(roles = []) {
    const session = await getSession();
    const userId = session?.user?.id;

    if (!session?.user || !userId) {
      return {
        response: Response.json(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        ),
      };
    }

    if (mongoose.isObjectIdOrHexString(String(userId))) {
      try {
        await connect();
        const dbUser = await findUser(String(userId));
        if (dbUser) {
          return {
            user: {
              ...dbUser,
              _id: dbUser._id ?? userId,
              id: String(dbUser._id ?? userId),
              email: dbUser.email ?? session.user.email ?? '',
              name: dbUser.name ?? session.user.name ?? 'User',
              role: dbUser.role ?? session.user.role ?? 'admin',
              isActive: true,
            },
          };
        }
      } catch {
        // Fall back to authenticated session user if lookup isn't needed
      }
    }

    return {
      user: {
        _id: userId,
        id: String(userId),
        email: session.user.email ?? '',
        name: session.user.name ?? 'User',
        role: session.user.role ?? 'admin',
        isActive: true,
      },
    };
  };
}
