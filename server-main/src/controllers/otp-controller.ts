import { Request, Response } from "express";
import { sendError, sendSuccess } from "../utils";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { usersTable, organizations } from "../db/schema";
import { eq } from "drizzle-orm";
import { sendOTPEmail } from "../utils/mailer";

// ─── Helper ───────────────────────────────────────────────────────────────────
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ─── Step 1: Request OTP ──────────────────────────────────────────────────────
export const ForgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    return sendError(res, { message: "Email is required", statusCode: 400 });
  }

  try {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Check organizations first
    const org = await db.query.organizations.findFirst({
      where: eq(organizations.email, email),
    });

    if (org) {
      await db
        .update(organizations)
        .set({ otpCode: otp, otpExpiresAt: expiresAt })
        .where(eq(organizations.id, org.id));

      await sendOTPEmail({ to: email, otp });
      return sendSuccess(res, { message: "OTP sent to your email" });
    }

    // Check users table
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
    });

    if (user) {
      await db
        .update(usersTable)
        .set({ otpCode: otp, otpExpiresAt: expiresAt })
        .where(eq(usersTable.user_id, user.user_id));

      await sendOTPEmail({ to: email, otp });
      return sendSuccess(res, { message: "OTP sent to your email" });
    }

    // Don't reveal whether email exists — return same message
    return sendSuccess(res, { message: "OTP sent to your email" });
  } catch (error) {
    console.error("ForgotPassword error:", error);
    return sendError(res, { message: "Failed to send OTP", statusCode: 500 });
  }
};

// ─── Step 2: Verify OTP ───────────────────────────────────────────────────────

export const VerifyOTP = async (req: Request, res: Response) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return sendError(res, { message: "Email and OTP are required", statusCode: 400 });
  }

  try {
    const now = new Date();

    // Check organizations
    const org = await db.query.organizations.findFirst({
      where: eq(organizations.email, email),
    });

    if (org) {
      if (org.otpCode !== otp) {
        return sendError(res, { message: "Invalid OTP", statusCode: 400, errorCode: "INVALID_OTP" });
      }
      if (!org.otpExpiresAt || org.otpExpiresAt < now) {
        return sendError(res, { message: "OTP has expired", statusCode: 400, errorCode: "OTP_EXPIRED" });
      }
      return sendSuccess(res, { message: "OTP verified" });
    }

    // Check users
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
    });

    if (user) {
      if (user.otpCode !== otp) {
        return sendError(res, { message: "Invalid OTP", statusCode: 400, errorCode: "INVALID_OTP" });
      }
      if (!user.otpExpiresAt || user.otpExpiresAt < now) {
        return sendError(res, { message: "OTP has expired", statusCode: 400, errorCode: "OTP_EXPIRED" });
      }
      return sendSuccess(res, { message: "OTP verified" });
    }

    return sendError(res, { message: "User not found", statusCode: 404, errorCode: "USER_NOT_FOUND" });
  } catch (error) {
    console.error("VerifyOTP error:", error);
    return sendError(res, { message: "Failed to verify OTP", statusCode: 500 });
  }
};

// ─── Step 3: Reset Password ───────────────────────────────────────────────────
export const ResetPassword = async (req: Request, res: Response) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return sendError(res, { message: "Email, OTP and new password are required", statusCode: 400 });
  }

  try {
    const now = new Date();
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Check organizations
    const org = await db.query.organizations.findFirst({
      where: eq(organizations.email, email),
    });

    if (org) {
      if (org.otpCode !== otp || !org.otpExpiresAt || org.otpExpiresAt < now) {
        return sendError(res, { message: "Invalid or expired OTP", statusCode: 400, errorCode: "INVALID_OTP" });
      }

      await db
        .update(organizations)
        .set({ hash: hashedPassword, otpCode: null, otpExpiresAt: null })
        .where(eq(organizations.id, org.id));

      return sendSuccess(res, { message: "Password reset successfully" });
    }

    // Check users
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
    });

    if (user) {
      if (user.otpCode !== otp || !user.otpExpiresAt || user.otpExpiresAt < now) {
        return sendError(res, { message: "Invalid or expired OTP", statusCode: 400, errorCode: "INVALID_OTP" });
      }

      await db
        .update(usersTable)
        .set({ hash: hashedPassword, otpCode: null, otpExpiresAt: null })
        .where(eq(usersTable.user_id, user.user_id));

      return sendSuccess(res, { message: "Password reset successfully" });
    }

    return sendError(res, { message: "User not found", statusCode: 404, errorCode: "USER_NOT_FOUND" });
  } catch (error) {
    console.error("ResetPassword error:", error);
    return sendError(res, { message: "Failed to reset password", statusCode: 500 });
  }
};