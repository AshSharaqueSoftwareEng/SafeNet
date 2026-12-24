import { Router } from "express";
import { GetMe, UserLogin, UserLogout, UserRegister,OrgRegister, GetAIContext } from "../controllers";
import { useGuard, validateData  } from "../middlewares";
import { createUserSchema, loginUserSchema } from "../validators/user.dto";
import {
  GoogleAuth,
  GoogleAuthCallback,
  GoogleCompleteRegistration,
} from "../controllers/user.controller";
import config from "../config/config";
import passport from "../config/passport";
import { ForgotPassword, VerifyOTP, ResetPassword } from "../controllers/otp-controller";
const router = Router();

router.post("/register", validateData(createUserSchema), UserRegister);
router.post("/org/register", OrgRegister);
router.post("/login", validateData(loginUserSchema), UserLogin);
router.post("/logout", UserLogout);
router.post("/google/complete", GoogleCompleteRegistration);
router.get("/me", useGuard, GetMe);
router.get("/google", GoogleAuth);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${config.CORS_ORIGIN}/login?error=google_auth_failed`,
    session: false,
  }),
  GoogleAuthCallback
);

// ─── Password Reset Flow ────────────────────────────────────────────────────
router.post("/forgot-password", ForgotPassword);
router.post("/verify-otp",      VerifyOTP);
router.post("/reset-password",  ResetPassword);

// AI personalization context — called by ai-service before generating responses
router.get("/ai-context", useGuard, GetAIContext);

export { router as userRouter };