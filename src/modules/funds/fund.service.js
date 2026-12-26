import Stripe from "stripe";
import { collections } from "../../config/db.js";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

const CURRENCY = "bdt";
const POISHA_PER_TAKA = 100;

const stripe = env.stripeKey && new Stripe(env.stripeKey);

const callStripe = async (request) => {
  if (!stripe) throw new ApiError(503, "Payments are not set up yet");
  try {
    return await request();
  } catch (err) {
    console.error("Stripe:", err.message);
    throw new ApiError(502, "Stripe could not process this payment. Please try again.");
  }
};

export const listFunds = async ({ page, limit }) => {
  const [items, total] = await Promise.all([
    collections.funds
      .find({}, { projection: { name: 1, amount: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    collections.funds.countDocuments(),
  ]);
  return {
    items: items.map(({ _id, ...fund }) => ({ id: _id, ...fund })),
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

/** Returns the address of Stripe's own payment page, so card details never reach us. */
export const startCheckout = async (amount, user) => {
  const session = await callStripe(() =>
    stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: amount * POISHA_PER_TAKA,
            product_data: { name: "Support FatickChari Blood-Seba" },
          },
        },
      ],
      metadata: { userId: user.id, name: user.name },
      success_url: `${env.clientUrl}/funding?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.clientUrl}/funding`,
    }),
  );
  return session.url;
};

export const confirmCheckout = async (sessionId, user) => {
  const session = await callStripe(() => stripe.checkout.sessions.retrieve(sessionId));
  if (session.metadata?.userId !== user.id) {
    throw new ApiError(403, "This payment belongs to another account");
  }
  if (session.payment_status !== "paid") {
    throw new ApiError(402, "This payment is not complete");
  }

  // The session id is the document id, so reloading the page cannot count a payment twice.
  await collections.funds.updateOne(
    { _id: session.id },
    {
      $setOnInsert: {
        userId: user.id,
        name: session.metadata.name,
        amount: session.amount_total / POISHA_PER_TAKA,
        createdAt: new Date(session.created * 1000),
      },
    },
    { upsert: true },
  );
};
