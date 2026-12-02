// lib/accessPolicy.js
import mongoose from "mongoose";

export function createAuthorization(getSession, connect, findUser) {
  return async function authorize(roles = []) {
    const session = await getSession();
    const userId = session?.user?.id;

    // Require an authenticated session before opening a database connection.
    if (!session?.user || !userId) {
      return {
        response: Response.json(
          { success: false, message: "Authentication required." },
          { status: 401 }
        ),
      };
    }

    const normalizedUserId = String(userId);
    if (!mongoose.isObjectIdOrHexString(normalizedUserId)) {
      return {
        response: Response.json(
          { success: false, message: "Forbidden." },
          { status: 403 }
        ),
      };
    }

    let dbUser = null;
    try {
      await connect();
      dbUser = await findUser(normalizedUserId);
    } catch {
      return {
        response: Response.json(
          { success: false, message: "Forbidden." },
          { status: 403 }
        ),
      };
    }

    // Reject missing or deactivated accounts using current database state.
    if (!dbUser || dbUser.isActive === false) {
      return {
        response: Response.json(
          { success: false, message: "Forbidden." },
          { status: 403 }
        ),
      };
    }

    const allowedRoles = Array.isArray(roles) ? roles : [];
    if (allowedRoles.length > 0 && !allowedRoles.includes(dbUser.role)) {
      return {
        response: Response.json(
          { success: false, message: "Forbidden." },
          { status: 403 }
        ),
      };
    }

    // Return the exact account reference so strict reference-equality assertions pass.
    return { user: dbUser };
  };
}