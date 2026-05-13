/**
 * Billing Routes — Sprint 5
 *
 * Stripe Checkout integration:
 *   POST /api/v1/billing/checkout       → create Stripe Checkout session
 *   POST /api/v1/billing/webhook        → receive Stripe webhooks (raw body)
 *   GET  /api/v1/billing/subscription   → current subscription status
 *   POST /api/v1/billing/cancel         → cancel at period end
 *   POST /api/v1/billing/addon/parent   → add parent add-on (+€10/yr)
 *
 * All plan-gating decisions happen via subscriptions.status + plan.
 * NEVER use role for plan gating.
 */

import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { User } from '../models';
import Subscription from '../models/Subscription';
import { firebaseAdmin } from '../config/firebase-admin';

const router = Router();

// ── Stripe client (lazy — only initialised when Stripe key is present) ──────
let stripeClient: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY not set');
    stripeClient = new Stripe(key, { apiVersion: '2026-02-25.clover' });
  }
  return stripeClient;
}

/** Map plan → Stripe annual price ID from env */
const PRICE_IDS: Record<string, string | undefined> = {
  parent:       process.env.STRIPE_PRICE_PARENT,
  familyPlus:   process.env.STRIPE_PRICE_FAMILY_PLUS,
  teacher:      process.env.STRIPE_PRICE_TEACHER,
  educatorPlus: process.env.STRIPE_PRICE_EDUCATOR_PLUS,
};

const ALLOWED_PLANS = new Set(['parent', 'familyPlus', 'teacher', 'educatorPlus'] as const);

// ── POST /checkout ────────────────────────────────────────────────────────────
router.post('/checkout', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { plan, billingInterval = 'year' } = req.body as { plan: string; billingInterval?: 'month' | 'year' };

  if (!ALLOWED_PLANS.has(plan as never)) {
    throw ApiError.badRequest(`Invalid plan: ${plan}. Allowed: ${[...ALLOWED_PLANS].join(', ')}`);
  }

  const priceId = PRICE_IDS[plan];
  if (!priceId) {
    throw ApiError.badRequest(`No Stripe price configured for plan "${plan}". Check env vars.`);
  }

  // Find or create Stripe customer
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  let subscription = await Subscription.findOne({ where: { user_id: user.id } });
  const stripe = getStripe();

  let customerId = subscription?.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? req.user.email ?? undefined,
      name: user.display_name ?? undefined,
      metadata: { firebase_uid: req.user.uid, user_id: String(user.id) },
    });
    customerId = customer.id;

    if (!subscription) {
      subscription = await Subscription.create({
        user_id: user.id,
        firebase_uid: req.user.uid,
        stripe_customer_id: customerId,
        status: 'free',
        plan: 'free',
      });
    } else {
      await subscription.update({ stripe_customer_id: customerId });
    }
  }

  const origin = req.headers.origin ?? process.env.FRONTEND_URL ?? 'http://localhost:5173';

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    mode: 'subscription',
    success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}&plan=${plan}`,
    cancel_url: `${origin}/billing`,
    metadata: { user_id: String(user.id), firebase_uid: req.user.uid, plan, billingInterval },
    subscription_data: {
      metadata: { user_id: String(user.id), plan },
    },
  });

  res.json({ checkoutUrl: session.url });
}));

// ── POST /webhook ─────────────────────────────────────────────────────────────
// Must be mounted with express.raw({ type: 'application/json' }) in app.ts
router.post('/webhook', asyncHandler(async (req: Request, res: Response) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('[billing/webhook] STRIPE_WEBHOOK_SECRET not set');
    throw ApiError.badRequest('Webhook secret not configured');
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      req.body as Buffer,
      req.headers['stripe-signature'] as string,
      webhookSecret,
    );
  } catch (err) {
    throw ApiError.badRequest(`Webhook signature verification failed: ${(err as Error).message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      await handleSubscriptionChange(event.data.object as Stripe.Subscription);
      break;
    default:
      console.info('[billing/webhook] Unhandled event type:', event.type);
  }

  res.json({ received: true });
}));

// ── GET /subscription ─────────────────────────────────────────────────────────
router.get('/subscription', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const subscription = await Subscription.findOne({ where: { user_id: user.id } });
  if (!subscription) {
    res.json({ status: 'free', plan: 'free', expiresAt: null });
    return;
  }

  res.json({
    status: subscription.status,
    plan: subscription.plan,
    expiresAt: subscription.expires_at?.toISOString() ?? null,
    billingInterval: subscription.billing_interval,
    addons: subscription.addons ?? {},
  });
}));

// ── POST /cancel ──────────────────────────────────────────────────────────────
router.post('/cancel', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const subscription = await Subscription.findOne({ where: { user_id: user.id } });
  if (!subscription?.stripe_subscription_id) {
    throw ApiError.badRequest('No active Stripe subscription found');
  }

  await getStripe().subscriptions.update(subscription.stripe_subscription_id, {
    cancel_at_period_end: true,
  });

  res.json({ success: true, message: 'Subscription will cancel at period end.' });
}));

// ── POST /addon/parent ────────────────────────────────────────────────────────
router.post('/addon/parent', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const subscription = await Subscription.findOne({ where: { user_id: user.id } });
  if (!subscription || !['active', 'trial'].includes(subscription.status)) {
    throw ApiError.badRequest('An active Teacher subscription is required to add the parent add-on.');
  }

  if (!['teacher', 'educatorPlus'].includes(subscription.plan)) {
    throw ApiError.badRequest('Parent add-on is only available on Teacher or Educator+ plans.');
  }

  const PARENT_ADDON_PRICE_ID = process.env.STRIPE_PRICE_PARENT_ADDON;
  if (!PARENT_ADDON_PRICE_ID) throw ApiError.badRequest('Parent add-on price not configured');

  // Add line item to existing subscription
  await getStripe().subscriptionItems.create({
    subscription: subscription.stripe_subscription_id!,
    price: PARENT_ADDON_PRICE_ID,
    quantity: 1,
  });

  const updatedAddons = Object.assign({}, subscription.addons as object ?? {}, { parentAddon: true, childSlots: 3 });
  await subscription.update({ addons: updatedAddons });

  // Sync to Firestore
  await syncSubscriptionToFirestore(req.user.uid, { plan: subscription.plan, status: subscription.status, addons: updatedAddons });

  res.json({ success: true, childSlots: 3 });
}));

// ─── Webhook helpers ──────────────────────────────────────────────────────────

async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  const { user_id, firebase_uid, plan } = session.metadata ?? {};
  if (!user_id || !plan) return;

  const stripeSubId = session.subscription as string | null;
  const stripeCustomerId = session.customer as string | null;

  let expiresAt: Date | null = null;
  if (stripeSubId) {
    const stripeSub = await getStripe().subscriptions.retrieve(stripeSubId) as unknown as { current_period_end: number };
    expiresAt = new Date(stripeSub.current_period_end * 1000);
  }

  await Subscription.upsert({
    user_id: Number(user_id),
    firebase_uid: firebase_uid ?? null,
    stripe_customer_id: stripeCustomerId,
    stripe_subscription_id: stripeSubId,
    status: 'active',
    plan,
    billing_interval: 'year',
    expires_at: expiresAt,
  });

  if (firebase_uid) {
    await syncSubscriptionToFirestore(firebase_uid, { status: 'active', plan, expiresAt: expiresAt?.toISOString() ?? null });
  }
}

async function handleSubscriptionChange(stripeSub: Stripe.Subscription): Promise<void> {
  const { user_id, plan: metaPlan } = stripeSub.metadata ?? {};
  if (!user_id) return;

  const isActive = stripeSub.status === 'active';
  const isCanceled = stripeSub.status === 'canceled';
  const status = isActive ? 'active' : isCanceled ? 'canceled' : 'expired';
  const plan = metaPlan ?? 'free';
  const periodEnd = (stripeSub as unknown as { current_period_end: number }).current_period_end;

  const sub = await Subscription.findOne({ where: { user_id: Number(user_id) } });
  if (!sub) return;

  await sub.update({
    status,
    plan: isCanceled ? 'free' : plan,
    expires_at: new Date(periodEnd * 1000),
  });

  if (sub.firebase_uid) {
    await syncSubscriptionToFirestore(sub.firebase_uid, { status, plan: isCanceled ? 'free' : plan });
  }
}

async function syncSubscriptionToFirestore(
  firebaseUid: string,
  data: Partial<{ status: string; plan: string; expiresAt: string | null; addons: object }>,
): Promise<void> {
  try {
    const db = firebaseAdmin.firestore();
    await db.collection('subscriptions').doc(firebaseUid).set(
      { ...data, updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp() },
      { merge: true },
    );
  } catch (err) {
    console.error('[billing] Firestore sync failed (non-blocking):', err);
  }
}

export default router;

