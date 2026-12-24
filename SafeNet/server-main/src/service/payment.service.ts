import Stripe from 'stripe';
import { db } from '../db/db';
import { organizationSubscriptions, subscriptionPlans } from '../db/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
});

class PaymentService {

  // ── Called once on startup to get plan list for frontend ──────────────────
  async getPlans() {
    const plans = await db.select().from(subscriptionPlans);
    return plans;
  }

  // ── Called after free registration ────────────────────────────────────────
  async activateFreeSubscription(organizationId: string) {
    const [freePlan] = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.name, 'free'))
      .limit(1);

    await db.insert(organizationSubscriptions).values({
      organizationId,
      planId:    freePlan.id,
      plan:      'free',
      status:    'active',
      startedAt: new Date(),
    });
  }

  // ── Called when pro org wants to upgrade ──────────────────────────────────
  async createCheckoutSession(organizationId: string, email: string, organizationName: string) {
    // Check if customer already exists
    const [existingSub] = await db
      .select()
      .from(organizationSubscriptions)
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    let customerId = existingSub?.stripeCustomerId;

    // Create Stripe customer if not exists
    if (!customerId) {
      const customer = await stripe.customers.create({
        email,
        name: organizationName,
        metadata: { organizationId }
      });
      customerId = customer.id;

      // Save customer ID to DB immediately
      await db
        .update(organizationSubscriptions)
        .set({ stripeCustomerId: customerId, updatedAt: new Date() })
        .where(eq(organizationSubscriptions.organizationId, organizationId));
    }

    // Get pro plan stripe price ID
    const [proPlan] = await db
  .select()
  .from(subscriptionPlans)
  .where(eq(subscriptionPlans.name, "pro"))
  .limit(1);

if (!proPlan?.stripePriceId) {
  throw new Error("Stripe price ID missing for pro plan");
}

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      customer:             customerId,
      payment_method_types: ['card'],
      line_items: [{
        price:    proPlan.stripePriceId!,
        quantity: 1,
      }],
      mode:        'subscription',
      success_url: `${process.env.FRONTEND_URL}/dashboard/organization?subscription=success`,
      cancel_url:  `${process.env.FRONTEND_URL}/subscription/plans?canceled=true`,
      metadata:    { organizationId },
    });

    return { sessionId: session.id, url: session.url };
  }

  // ── Cancel subscription at period end ─────────────────────────────────────
  async cancelSubscription(organizationId: string) {
  const [sub] = await db
    .select()
    .from(organizationSubscriptions)
    .where(eq(organizationSubscriptions.organizationId, organizationId));

  console.log('sub found:', sub);

  if (!sub?.stripeSubscriptionId) {
    throw new Error('No active Stripe subscription found');
  }

  try {
    const stripeSub: any = await stripe.subscriptions.update(
      sub.stripeSubscriptionId,
      { cancel_at_period_end: true }
    );
    console.log('Stripe response:', JSON.stringify(stripeSub, null, 2)); // ← add

    const currentPeriodEnd =
  stripeSub.current_period_end ??
  stripeSub.items?.data?.[0]?.current_period_end ??
  stripeSub.cancel_at;
    
    await db
      .update(organizationSubscriptions)
      .set({
        status:    'canceling',
        expiresAt: new Date(currentPeriodEnd * 1000),
        updatedAt: new Date(),
      })
      .where(eq(organizationSubscriptions.organizationId, organizationId));
  } catch (err) {
    console.error('Stripe/DB error in cancelSubscription:', err); // ← add
    throw err;
  }
}

  // ── Undo cancellation before period ends ──────────────────────────────────
  async reactivateSubscription(organizationId: string) {
    const [sub] = await db
      .select()
      .from(organizationSubscriptions)
      .where(eq(organizationSubscriptions.organizationId, organizationId));

    if (!sub?.stripeSubscriptionId) {
      throw new Error('No subscription found');
    }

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
  }

  // ── Get subscription status for dashboard ─────────────────────────────────
  async getSubscriptionStatus(organizationId: string) {
    const [result] = await db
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

    return result;
  }
  async updatePlan(id: string, fields: { displayName?: string; price?: number }) {
    const [updated] = await db
      .update(subscriptionPlans)
      .set({
        ...(fields.displayName !== undefined && { displayName: fields.displayName }),
        ...(fields.price !== undefined && { price: fields.price }),
      })
      .where(eq(subscriptionPlans.id, id))
      .returning();

    if (!updated) {
      throw new Error("Subscription plan not found");
    }
    return updated;
  }

  async handleWebhook(payload: Buffer, signature: string) {
  const event = stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );

  // process event here
  return { success: true };
}
}

export const paymentService = new PaymentService();