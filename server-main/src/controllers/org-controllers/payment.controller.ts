import type { Request, Response } from "express";
import { paymentService } from "../../service/payment.service";
 
export class PaymentController {
 
  // GET /api/payments/plans
  getPlans = async (_req: Request, res: Response) => {
    try {
      const plans = await paymentService.getPlans();
      res.json({ success: true, data: plans });
    } catch (err) {
      console.error("[getPlans]", err);
      res.status(500).json({ success: false, message: "Failed to fetch plans" });
    }
  };
 
  // POST /api/payments/webhook  — called by Stripe (NO auth middleware)
  // ⚠️  Must be registered with express.raw() — see routes file
  handleWebhook = async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"] as string;
    if (!signature) {
      return res.status(400).json({ message: "Missing stripe-signature header" });
    }
    try {
      const result = await paymentService.handleWebhook(req.body as Buffer, signature);
      res.json(result);
    } catch (err) {
      console.error("[webhook]", (err as Error).message);
      res.status(400).json({ message: (err as Error).message });
    }
  };
}
 
export const paymentController = new PaymentController()

export { paymentService };
