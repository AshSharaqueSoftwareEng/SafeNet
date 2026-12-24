// src/routes/organization.route.ts
import { Router } from 'express';
import { OrganizationController } from '../controllers/org-controllers/organization.controller';
import { useGuard } from '../middlewares';
import { AuthenticatedRequest } from '../middlewares/guard';
import { db } from '../db/db';
import { organizations } from '../db/schema';
import { eq } from 'drizzle-orm';
import { paymentService } from '../service/payment.service';
import { sendError, sendSuccess } from '../utils';



const router = Router();
const organizationController = new OrganizationController();
const ctrl   = new OrganizationController();

// Returns the org profile for the currently authenticated organization user
router.get('/me', useGuard, async (req: AuthenticatedRequest, res) => {
  const { id, effectiveRole } = req.user;
  if (effectiveRole !== 'organization') {
    return sendError(res, { message: 'Not an organization account', statusCode: 403 });
  }
  const org = await db.query.organizations.findFirst({ where: eq(organizations.id, id) });
  if (!org) return sendError(res, { message: 'Organization not found', statusCode: 404 });
  const { hash: _, ...data } = org;
  return sendSuccess(res, { data });
});

router.get('/:id/subscription', useGuard, async (req: AuthenticatedRequest, res) => {
  try {
    const status = await paymentService.getSubscriptionStatus(req.params.id);
    if (!status) return sendError(res, { message: 'Subscription not found', statusCode: 404 });
    return sendSuccess(res, { data: status });
  } catch (err: any) {
    return sendError(res, { message: err.message, statusCode: 500 });
  }
});

// POST upgrade to pro (from billing page)
router.post('/:id/subscription/checkout', useGuard, async (req: AuthenticatedRequest, res) => {
  try {
    const org = await db.query.organizations.findFirst({
      where: eq(organizations.id, req.params.id)
    });
    if (!org) return sendError(res, { message: 'Organization not found', statusCode: 404 });

    const result = await paymentService.createCheckoutSession(
      req.params.id,
      org.email,
      org.organizationName,
    );
    return sendSuccess(res, { data: result });
  } catch (err: any) {
    return sendError(res, { message: err.message, statusCode: 500 });
  }
});

// POST cancel subscription
router.post('/:id/subscription/cancel', useGuard, async (req: AuthenticatedRequest, res) => {
  try {
    await paymentService.cancelSubscription(req.params.id);
    return sendSuccess(res, { data: { message: 'Subscription will cancel at period end' } });
  } catch (err: any) {
    return sendError(res, { message: err.message, statusCode: 500 });
  }
});

// POST reactivate subscription
router.post('/:id/subscription/reactivate', useGuard, async (req: AuthenticatedRequest, res) => {
  try {
    await paymentService.reactivateSubscription(req.params.id);
    return sendSuccess(res, { data: { message: 'Subscription reactivated' } });
  } catch (err: any) {
    return sendError(res, { message: err.message, statusCode: 500 });
  }
});



// Make sure to bind 'this' context or use arrow functions
router.get('/plans', (req, res) => organizationController.getPlans(req, res));
router.post('/register', (req, res) => organizationController.register(req, res));
router.post('/checkout/public', (req, res) => ctrl.createPublicCheckout(req, res));
router.post('/', (req, res) => organizationController.create(req, res));
router.get('/', (req, res) => organizationController.getAll(req, res));
router.get('/:id', (req, res) => organizationController.getById(req, res));
router.get('/:id/stats', (req, res) => organizationController.getStats(req, res));
router.put('/:id', (req, res) => organizationController.update(req, res));
router.delete('/:id', (req, res) => organizationController.delete(req, res));
router.get('/:id/profile', (req, res) => organizationController.getProfile(req, res));
router.put('/:id/profile', (req, res) => organizationController.updateProfile(req, res));

// export default router;
export { router as organizationRouter};