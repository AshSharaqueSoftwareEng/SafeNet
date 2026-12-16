import { Router } from "express";
import { paymentController } from "../controllers/org-controllers/payment.controller";

const router = Router();

// GET /api/payments/plans
router.get("/plans", paymentController.getPlans);

// POST /api/payments/webhook
router.post("/webhook", paymentController.handleWebhook);

export { router as paymentRouter };