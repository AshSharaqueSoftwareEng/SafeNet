import { Request, Response } from 'express';
import Stripe from 'stripe';
import { db } from '../db/db';
import { organizationSubscriptions, subscriptionPlans } from '../db/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-05-27.dahlia',
});

export const webhookHandler = async (req: Request, res: Response): Promise<void> => {
  const sig = req.headers['stripe-signature'] as string;
  let event: any;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature failed:', err);
    res.status(400).send('Webhook Error');
    return;
  }

  console.log(`Webhook received: ${event.type}`);

  switch (event.type) {

    case 'checkout.session.completed': {
      const session        = event.data.object as any;
      const organizationId = session.metadata?.organizationId;

      console.log('checkout.session.completed — organizationId:', organizationId);

      if (!organizationId) {
        console.error('No organizationId in session metadata');
        break;
      }

      const [proPlan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.name, 'pro'));

      if (!proPlan) {
        console.error('Pro plan not found in DB — run your seed!');
        break;
      }

      // ✅ Upsert — works for both new Pro orgs and upgrades
      await db
        .insert(organizationSubscriptions)
        .values({
          organizationId,
          planId:               proPlan.id,
          plan:                 'pro',
          status:               'active',
          stripeSubscriptionId: session.subscription as string,
          startedAt:            new Date(),
        })
        .onConflictDoUpdate({
          target: organizationSubscriptions.organizationId,
          set: {
            plan:                 'pro',
            planId:               proPlan.id,
            status:               'active',
            stripeSubscriptionId: session.subscription as string,
            expiresAt:            null,
            updatedAt:            new Date(),
          },
        });

      console.log(`Organization ${organizationId} upgraded to Pro`);
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as any;

      console.log('customer.subscription.deleted — subscriptionId:', subscription.id);

      const [freePlan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.name, 'free'));

      if (!freePlan) {
        console.error('Free plan not found in DB — run your seed!');
        break;
      }

      await db
        .update(organizationSubscriptions)
        .set({
          plan:                 'free',
          planId:               freePlan.id,
          status:               'active',
          stripeSubscriptionId: null,
          expiresAt:            null,
          updatedAt:            new Date(),
        })
        .where(eq(organizationSubscriptions.stripeSubscriptionId, subscription.id));

      console.log(`Subscription ${subscription.id} downgraded to free`);
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
};