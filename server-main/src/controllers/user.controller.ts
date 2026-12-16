import { Request, Response } from "express";
import { sendError, sendSuccess } from "../utils";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config/config";
import { AuthenticatedRequest } from "../middlewares";
import { db } from "../db";
import { usersTable, organizations, quizResults, blogReads, extensionUsers, supervisors } from "../db/schema";
import { and, eq ,or } from "drizzle-orm";
import passport from "passport";

// Student Register
export const UserRegister = async (req: Request, res: Response) => {
  const { email, firstName, lastName, password, organizationId } = req.body;
  const username = email;

  const existingUser = await db.query.usersTable.findFirst({
    where: eq(usersTable.email, email),
  });

  if (existingUser) {
    // Account was pre-created by an org bulk upload — tell the student to log in instead
    if (existingUser.organizationId) {
      return sendError(res, {
        message: "An account with this email already exists. Your organisation has already set up your account — please log in instead.",
        statusCode: 409,
      });
    }
    return sendError(res, {
      message: "Email already exists",
      statusCode: 400,
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.insert(usersTable).values({
      username,
      email,
      firstName,
      lastName,
      hash: hashedPassword,
      role: "student",
      organizationId: organizationId || null,
    });
    return sendSuccess(res, { message: "Student registered successfully" });
  } catch (error) {
    return sendError(res, {
      message: "Failed to register student",
      statusCode: 500,
    });
  }
};

// Organization Register
export const OrgRegister = async (req: Request, res: Response) => {
  const {
    email,
    organizationName,
    organizationType,
    website,
    contactNumber,
    password,
  } = req.body;
  const username = email;

  const existingOrg = await db.query.organizations.findFirst({
    where: eq(organizations.email, email),
  });
  if (existingOrg)
    return sendError(res, {
      message: "Email already exists",
      statusCode: 400,
    });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.insert(organizations).values({
      username,
      email,
      organizationName,
      organizationType,
      website: website || null,
      contactNumber,
      hash: hashedPassword,
    });
    return sendSuccess(res, {
      message: "Organization registered successfully",
    });
  } catch (error) {
    return sendError(res, {
      message: "Failed to register organization",
      statusCode: 500,
    });
  }
};

export const UserLogin = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  try {
    // Check organizations table first
   const org = await db.query.organizations.findFirst({
  where: or(
    eq(organizations.email, username),
    eq(organizations.username, username)
  ),
});

    if (org) {
      const isPasswordValid = await bcrypt.compare(password, org.hash);
      if (!isPasswordValid) {
        return sendError(res, {
          message: "Invalid password",
          statusCode: 401,
          errorCode: "INVALID_PASSWORD",
        });
      }

      const token = jwt.sign(
        {
          id: org.id,
          username: org.username,
          email: org.email,
          effectiveRole: "organization",
        },
        config.JWT_SECRET!,
        { expiresIn: "7d" }
      );

      const isProd = config.NODE_ENV?.trim() === "production";
      res.cookie("token", token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: 7 * 24 * 3600000,
      });

      const cookieOpts = {
        httpOnly: false,
        secure: isProd,
        sameSite: (isProd ? "none" : "lax") as "none" | "lax",
        maxAge: 7 * 24 * 3600000,
      };
      res.cookie("orgId", org.id, cookieOpts);
      res.cookie("effectiveRole", "organization", cookieOpts);

      return sendSuccess(res, {
        message: "Logged in successfully",
        data: {
          username: org.username,
          email: org.email,
          organizationName: org.organizationName,
          effectiveRole: "organization",
          orgId: org.id,
        },
      });
    }

    // Check users table
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.username, username),
    });

    if (!user) {
      return sendError(res, {
        message: "User not found",
        statusCode: 404,
        errorCode: "USER_NOT_FOUND",
      });
    }

    if (!user.hash) {
      return sendError(res, {
        message: "Invalid password",
        statusCode: 401,
        errorCode: "INVALID_PASSWORD",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.hash);
    if (!isPasswordValid) {
      return sendError(res, {
        message: "Invalid password",
        statusCode: 401,
        errorCode: "INVALID_PASSWORD",
      });
    }

    const effectiveRole =
      user.role === "admin"
        ? "admin"
        : user.role === "supervisor"
        ? "supervisor"
        : user.organizationId
        ? "org_student"
        : "student";

    // Supervisor-specific: verify account is active and retrieve profile metadata
    let supProfile: { id: string; status: string; mustChangePassword: boolean } | null = null;
    if (user.role === "supervisor") {
      const supRows = await db
        .select({ id: supervisors.id, status: supervisors.status, mustChangePassword: supervisors.mustChangePassword })
        .from(supervisors)
        .where(eq(supervisors.userId, user.user_id))
        .limit(1);

      if (supRows.length === 0 || supRows[0].status === "invited") {
        return sendError(res, {
          message: "Account not yet activated. Please accept the invite link sent to your email first.",
          statusCode: 401,
        });
      }
      if (supRows[0].status === "inactive") {
        return sendError(res, {
          message: "Your account has been deactivated. Contact your organisation admin.",
          statusCode: 401,
        });
      }
      supProfile = supRows[0];
      await db.update(supervisors).set({ lastLoginAt: new Date() }).where(eq(supervisors.id, supProfile.id));
    }

    const token = jwt.sign(
      {
        id:             user.user_id,
        username:       user.username,
        email:          user.email,
        role:           user.role,
        organizationId: user.organizationId ?? null,
        orgId:          user.organizationId ?? null,
        effectiveRole,
        ...(supProfile ? { supervisorProfileId: supProfile.id } : {}),
      },
      config.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    const isProd2 = config.NODE_ENV?.trim() === "production";
    res.cookie("token", token, {
      httpOnly: true,
      secure: isProd2,
      sameSite: isProd2 ? "none" : "lax",
      maxAge: 7 * 24 * 3600000,
    });

    const cookieOpts2 = {
      httpOnly: false,
      secure: isProd2,
      sameSite: (isProd2 ? "none" : "lax") as "none" | "lax",
      maxAge: 7 * 24 * 3600000,
    };

    res.cookie("effectiveRole", effectiveRole, cookieOpts2);
    res.cookie("studentId", String(user.user_id), cookieOpts2);
    if (user.organizationId) res.cookie("orgId", user.organizationId, cookieOpts2);
    if (supProfile) res.cookie("supervisorId", supProfile.id, cookieOpts2);

    return sendSuccess(res, {
      message: "Logged in successfully",
      data: {
        token,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        effectiveRole,
        organizationId: user.organizationId ?? null,
        orgId: user.organizationId ?? null,
        studentId: user.user_id,
        ...(supProfile
          ? { supervisorId: supProfile.id, mustChangePassword: supProfile.mustChangePassword }
          : {}),
      },
    });
  } catch (error) {
    console.error("UserLogin error:", error);
    return sendError(res, { message: "Failed to log in user", statusCode: 500 });
  }
};

export const UserLogout = async (req: Request, res: Response) => {
  try {
    const isProd3 = config.NODE_ENV?.trim() === "production";
    const clearOpts = {
      secure: isProd3,
      sameSite: (isProd3 ? "none" : "lax") as "none" | "lax",
    };
    res.clearCookie("token",        { ...clearOpts, httpOnly: true });
    res.clearCookie("orgId",         clearOpts);
    res.clearCookie("effectiveRole", clearOpts);
    res.clearCookie("studentId",     clearOpts);
    res.clearCookie("supervisorId",  clearOpts);

    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Pragma", "no-cache");

    return sendSuccess(res, { message: "User logged out successfully" });
  } catch (error) {
    return sendError(res, {
      message: "Failed to log out user",
      statusCode: 500,
    });
  }
};

export const GetMe = async (req: AuthenticatedRequest, res: Response) => {
  const { username } = req.user;

  try {
    const userData = await db.query.usersTable.findFirst({
      where: eq(usersTable.username, username),
    });

    if (!userData) {
      return sendError(res, {
        message: "User not found",
        statusCode: 404,
        errorCode: "USER_NOT_FOUND",
      });
    }
    return sendSuccess(res, {
      message: "User data retrieved successfully",
      data: userData,
    });
  } catch (error) {
    return sendError(res, {
      message: "Failed to retrieve user data",
      statusCode: 500,
    });
  }
};

export const GoogleCompleteRegistration = async (
  req: Request,
  res: Response
) => {
  const { email, firstName, lastName, role } = req.body;

  if (!email || !role) {
    return sendError(res, {
      message: "Email and role are required",
      statusCode: 400,
    });
  }

  try {
    const isProd = config.NODE_ENV?.trim() === "production";
    const cookieOpts = {
      httpOnly: false,
      secure: isProd,
      sameSite: (isProd ? "none" : "lax") as "none" | "lax",
      maxAge: 7 * 24 * 3600000,
    };

    // ─── Organization flow ────────────────────────────────────────────────────
    if (role === "organization") {
      let org = await db.query.organizations.findFirst({
        where: eq(organizations.email, email),
      });

      if (!org) {
        await db.insert(organizations).values({
          username: email,
          email,
          organizationName:
            `${firstName ?? ""} ${lastName ?? ""}`.trim() || email,
          organizationType: "other",
          contactNumber: "",
          hash: "", // no password for OAuth users
        });

        org = await db.query.organizations.findFirst({
          where: eq(organizations.email, email),
        });
      }

      if (!org) {
        return sendError(res, {
          message: "Failed to create organization",
          statusCode: 500,
        });
      }

      const token = jwt.sign(
        {
          id: org.id,
          username: org.username,
          email: org.email,
          effectiveRole: "organization",
        },
        config.JWT_SECRET!,
        { expiresIn: "7d" }
      );

      res.cookie("token", token, { ...cookieOpts, httpOnly: true });
      res.cookie("orgId", String(org.id), cookieOpts);
      res.cookie("effectiveRole", "organization", cookieOpts);

      return sendSuccess(res, {
        message: "Organization account ready",
        data: {
          token,
          effectiveRole: "organization",
          email: org.email,
          organizationName: org.organizationName,
          orgId: org.id,
        },
      });
    }

    // ─── Student flow ─────────────────────────────────────────────────────────
    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
    });

    if (!user) {
      await db.insert(usersTable).values({
        username: email,
        email,
        firstName: firstName ?? "",
        lastName: lastName ?? "",
        hash: "", // no password for OAuth users
        role: "student",
      });

      user = await db.query.usersTable.findFirst({
        where: eq(usersTable.email, email),
      });
    }

    if (!user) {
      return sendError(res, {
        message: "Failed to create user",
        statusCode: 500,
      });
    }

    const effectiveRole = user.organizationId ? "org_student" : "student";

    const token = jwt.sign(
      {
        id: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId ?? null,
        effectiveRole,
      },
      config.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, { ...cookieOpts, httpOnly: true });
    res.cookie("effectiveRole", effectiveRole, cookieOpts);

    return sendSuccess(res, {
      message: "Student account ready",
      data: {
        token,
        effectiveRole,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        studentId: user.user_id,
        orgId: user.organizationId ?? null,
      },
    });
  } catch (error) {
    console.error("GoogleCompleteRegistration error:", error);
    return sendError(res, {
      message: "Failed to complete Google registration",
      statusCode: 500,
    });
  }
};

export const GoogleAuth = passport.authenticate("google", {
  scope: ["profile", "email"],
  session: false,
});

export const GoogleAuthCallback = async (req: Request, res: Response) => {
  const user = req.user as { email: string; firstName: string; lastName: string };

  if (!user) {
    return res.redirect(
      `${config.CORS_ORIGIN}/login?error=google_auth_failed`
    );
  }

  try {
    const isProd = config.NODE_ENV?.trim() === "production";

    // Check if user already exists in either table
    const existingOrg = await db.query.organizations.findFirst({
      where: eq(organizations.email, user.email),
    });

    if (existingOrg) {
      // Returning org user — sign them in directly
      const token = jwt.sign(
        {
          id: existingOrg.id,
          username: existingOrg.username,
          email: existingOrg.email,
          effectiveRole: "organization",
        },
        config.JWT_SECRET!,
        { expiresIn: "7d" }
      );

      const cookieOpts = {
        httpOnly: false,
        secure: isProd,
        sameSite: (isProd ? "none" : "lax") as "none" | "lax",
        maxAge: 7 * 24 * 3600000,
      };

      res.cookie("token", token, { ...cookieOpts, httpOnly: true });
      res.cookie("orgId", String(existingOrg.id), cookieOpts);
      res.cookie("effectiveRole", "organization", cookieOpts);

      // Redirect via the client-side callback so first-party cookies get set
      // on the client domain (cross-domain server cookies are invisible there).
      const callbackParams = new URLSearchParams({
        effectiveRole: "organization",
        orgId: String(existingOrg.id),
      });
      return res.redirect(`${config.CORS_ORIGIN}/auth/callback?${callbackParams.toString()}`);
    }

    const existingUser = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, user.email),
    });

    if (existingUser) {
      // Returning user — sign them in directly
      const effectiveRole =
        existingUser.role === "admin"
          ? "admin"
          : existingUser.role === "supervisor"
          ? "supervisor"
          : existingUser.organizationId
          ? "org_student"
          : "student";

      const token = jwt.sign(
        {
          id: existingUser.user_id,
          username: existingUser.username,
          email: existingUser.email,
          role: existingUser.role,
          organizationId: existingUser.organizationId ?? null,
          effectiveRole,
        },
        config.JWT_SECRET!,
        { expiresIn: "7d" }
      );

      const cookieOpts = {
        httpOnly: false,
        secure: isProd,
        sameSite: (isProd ? "none" : "lax") as "none" | "lax",
        maxAge: 7 * 24 * 3600000,
      };

      res.cookie("token", token, { ...cookieOpts, httpOnly: true });
      res.cookie("effectiveRole", effectiveRole, cookieOpts);

      // Redirect via the client-side callback so first-party cookies get set
      // on the client domain (cross-domain server cookies are invisible there).
      const callbackParams = new URLSearchParams({
        effectiveRole,
        studentId: String(existingUser.user_id),
      });
      if (existingUser.organizationId) {
        callbackParams.set("orgId", String(existingUser.organizationId));
      }
      return res.redirect(`${config.CORS_ORIGIN}/auth/callback?${callbackParams.toString()}`);
    }

    // New user — redirect to role selection page
    const params = new URLSearchParams({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    return res.redirect(
      `${config.CORS_ORIGIN}/google-role?${params.toString()}`
    );
  } catch (error) {
    console.error("GoogleAuthCallback error:", error);
    return res.redirect(
      `${config.CORS_ORIGIN}/login?error=google_auth_failed`
    );
  }
};

export const GetAIContext = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  try {
    const role = user.effectiveRole ?? user.role;

    // The assistant is only for landing-page visitors and registered students
    // (personal or under an organisation). Organisations, supervisors and admins
    // are not permitted to use it — refuse with a distinct code the ai-service
    // recognises to block the conversation entirely.
    if (role === "organization" || role === "supervisor" || role === "admin") {
      return sendError(res, {
        message: "The assistant is available to students and visitors only.",
        statusCode: 403,
        errorCode: "CHATBOT_NOT_ALLOWED",
      });
    }

    // student / org_student
    const userId = user.id;
    const student = await db.query.usersTable.findFirst({
      where: eq(usersTable.user_id, userId),
      columns: { firstName: true, lastName: true, email: true, organizationId: true },
    });

    if (!student) return sendError(res, { message: "User not found", statusCode: 404 });

    const [quizRows, blogRows, extRow] = await Promise.all([
      db.select({ score: quizResults.score })
        .from(quizResults)
        .where(and(eq(quizResults.studentId, userId), eq(quizResults.completed, true))),
      db.select({ blogId: blogReads.blogId })
        .from(blogReads)
        .where(eq(blogReads.studentId, userId)),
      db.query.extensionUsers.findFirst({
        where: eq(extensionUsers.email, student.email),
        columns: { totalScanned: true, unsafeSitesCount: true },
      }),
    ]);

    const quizCompleted = quizRows.length;
    const avgQuizScore = quizCompleted > 0
      ? Math.round(quizRows.reduce((sum, r) => sum + r.score, 0) / quizCompleted)
      : 0;

    return sendSuccess(res, {
      data: {
        type: role,
        name: `${student.firstName} ${student.lastName}`,
        email: student.email,
        hasOrg: !!student.organizationId,
        quizCompleted,
        avgQuizScore,
        blogsRead: blogRows.length,
        extensionInstalled: !!extRow,
        extensionTotalScans: extRow?.totalScanned ?? 0,
        threatsDetected: extRow?.unsafeSitesCount ?? 0,
      },
    });
  } catch (error) {
    console.error("[ai-context] error:", error);
    return sendError(res, { message: "Failed to load user context", statusCode: 500 });
  }
}