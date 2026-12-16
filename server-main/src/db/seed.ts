import { db }  from './db';
import { subscriptionPlans } from './schema';

async function seed() {
  await db.insert(subscriptionPlans).values([
    {
      name:          'free',
      displayName:   'Free Plan',
      price:         0,
      stripePriceId: null,
      hasAnalytics:  false,
      hasReports:    false,
    },
    {
      name:          'pro',
      displayName:   'Pro Plan',
      price:         2900,
      stripePriceId: process.env.STRIPE_PRO_PRICE_ID ?? '',
      hasAnalytics:  true,
      hasReports:    true,
    },
  ]).onConflictDoNothing();

  console.log('Plans seeded successfully');
  process.exit(0);
}

seed().catch(console.error);