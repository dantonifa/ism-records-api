import mongoose from 'mongoose';

export function createAuthorization(getSession, connect, findUser) {
  return async function authorize(roles = []) {
    const session = await getSession();
    const userId = session?.user?.id;

    if (!session?.user || !userId) {
      return {
        response: Response.json(
          { success: false, message: 'Authentication required.' },
          { status: 401 }
        ),
      };
    }

    const normalizedUserId = String(userId);
    if (!mongoose.isObjectIdOrHexString(normalizedUserId)) {
      return {
        response: Response.json(
          { success: false, message: 'Forbidden.' },
          { status: 403 }
        ),
      };
    }

    await connect();
    const dbUser = await findUser(normalizedUserId);

    if (!dbUser || dbUser.isActive === false) {
      return {
        response: Response.json(
          { success: false, message: 'Forbidden.' },
          { status: 403 }
        ),
      };
    }

    const allowedRoles = Array.isArray(roles) ? roles : [];
    if (allowedRoles.length > 0 && !allowedRoles.includes(dbUser.role)) {
      return {
        response: Response.json(
          { success: false, message: 'Forbidden.' },
          { status: 403 }
        ),
      };
    }

    return { user: dbUser };
  };
}
