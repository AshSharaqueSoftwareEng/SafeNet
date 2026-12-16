import express from 'express';
import Stripe from 'stripe';
import { db } from '../db';
import { 
  organizationSubscriptions, 
  subscriptionPlans 
} from '../db/schema';
import { eq } from 'drizzle-orm';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// ─── 1. GET current subscription status ────────────────────────────────────
router.get('/status/:organizationId', async (req, res) => {
  try {
    const { organizationId } = req.params;

    const result = await db
      .select({
        plan:                 organizationSubscriptions.plan,
        status:               organizationSubscriptions.status,
        expiresAt:            organizationSubscriptions.expiresAt,
        stripeSubscriptionId: organizationSubscriptions.stripeSubscriptionId,
        hasAnalytics:         subscriptionPlans.hasAnalytics,
        hasReports:           subscriptionPlans.hasReports,
        price:                subscriptionPlans.price,
      })
      .from(organizationSubscriptions)
      .innerJoin(
        subscriptionPlans,
        eq(organizationSubscriptions.planId, subscriptionPlans.id)
      )
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    if (!result.length) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── 2. CREATE Stripe checkout session (Free → Pro) ────────────────────────
router.post('/create-checkout-session', async (req, res) => {
  try {
    const { organizationId, email, organizationName } = req.body;

    // Get current subscription
    const [sub] = await db
      .select()
      .from(organizationSubscriptions)
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    // Create or reuse Stripe customer
    let customerId = sub?.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email,
        name: organizationName,
        metadata: { organizationId }
      });
      customerId = customer.id;

      // Save customer ID immediately
      await db
        .update(organizationSubscriptions)
        .set({ stripeCustomerId: customerId, updatedAt: new Date() })
        .where(eq(organizationSubscriptions.organizationId, organizationId));
    }

    // Get Pro plan price ID from DB
    const [proPlan] = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.name, 'pro'));

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price:    proPlan.stripePriceId!,
        quantity: 1,
      }],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/dashboard/organization?subscription=success`,
      cancel_url:  `${process.env.FRONTEND_URL}/dashboard/organization/billing?canceled=true`,
      metadata: { organizationId }
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create checkout session' });
  }
});

// ─── 3. CANCEL subscription ─────────────────────────────────────────────────
router.post('/cancel/:organizationId', async (req, res) => {
  try {
      const { organizationId } = req.params;

    const [sub] = await db
      .select()
      .from(organizationSubscriptions)
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    if (!sub?.stripeSubscriptionId) {
      return res.status(400).json({ message: 'No active subscription found' });
    }
    
    // Tell Stripe to cancel at period end (not immediately)
    const stripeSub = await stripe.subscriptions.update(
      sub.stripeSubscriptionId,
      { cancel_at_period_end: true }
    ) as any;

    // Save canceling status and expiry date
    await db
      .update(organizationSubscriptions)
      .set({
        status:    'canceling',
        expiresAt: new Date(stripeSub.current_period_end * 1000),
        updatedAt: new Date(),
      })
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel subscription' });
  }
});

// ─── 4. REACTIVATE subscription (undo cancel) ───────────────────────────────
router.post('/reactivate/:organizationId', async (req, res) => {
  try {
    const { organizationId } = req.params;

    const [sub] = await db
      .select()
      .from(organizationSubscriptions)
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    if (!sub?.stripeSubscriptionId) {
      return res.status(400).json({ message: 'No subscription found' });
    }

    // Tell Stripe to NOT cancel at period end
    await stripe.subscriptions.update(
      sub.stripeSubscriptionId,
      { cancel_at_period_end: false }
    );

    await db
      .update(organizationSubscriptions)
      .set({
        status:    'active',
        expiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reactivate subscription' });
  }
});

export default router;