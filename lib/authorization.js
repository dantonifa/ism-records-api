
import { auth } from "../auth.js";
import { dbConnect } from "./db.js";
import User from "../models/User.js";

export async function getAuthenticatedUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      user: null,
      response: Response.json(
        {
          success: false,
          error: "Authentication required.",
        },
        { status: 401 },
      ),
    };
  }

  try {
    await dbConnect();

    const currentUser = await User.findById(session.user.id)
      .select("name email role accountStatus isActive")
      .lean();

    if (
      !currentUser ||
      currentUser.accountStatus !== "approved" ||
      currentUser.isActive !== true
    ) {
      return {
        user: null,
        response: Response.json(
          {
            success: false,
            error: "Your account is inactive or not approved.",
          },
          { status: 403 },
        ),
      };
    }

    return {
      user: {
        id: currentUser._id.toString(),
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
      },
      response: null,
    };
  } catch (error) {
    console.error("Authorization error:", error);

    return {
      user: null,
      response: Response.json(
        {
          success: false,
          error: "Unable to verify account authorization.",
        },
        { status: 500 },
      ),
    };
  }
}

export async function requireRole(allowedRoles) {
  const { user, response } = await getAuthenticatedUser();

  if (response) {
    return { user: null, response };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      user: null,
      response: Response.json(
        {
          success: false,
          error: "You do not have permission to perform this action.",
        },
        { status: 403 },
      ),
    };
  }

  return { user, response: null };
}
