/**
 * Vercel Serverless Function: Stripe Checkout Session Creator
 * Endpoint: POST /api/create-checkout-session
 *
 * Prices are validated server-side so buyers cannot tamper with totals.
 * Set STRIPE_SECRET_KEY in your Vercel (or hosting) environment variables.
 */

const Stripe = require("stripe");

// Authoritative server-side price table (in USD cents)
const CATALOG_PRICES = {
  "golden-bridge": {
    title: "The Bridge",
    editionTotal: 5,
    sizes: {
      "5x7": { label: '5 × 7" Matte Print', amount: 1400 }
    }
  },
  "poolside-fire": {
    title: "An Afternoon at the Pool",
    editionTotal: 5,
    sizes: {
      "5x7": { label: '5 × 7" Matte Print', amount: 1400 }
    }
  },
  "blue-swing": {
    title: "I Can't See",
    editionTotal: 5,
    sizes: {
      "5x7": { label: '5 × 7" Matte Print', amount: 1400 }
    }
  },
  "floating-cubes": {
    title: "They Are Here",
    editionTotal: 5,
    sizes: {
      "5x7": { label: '5 × 7" Matte Print', amount: 1400 }
    }
  }
};

const FREE_SHIPPING_THRESHOLD_CENTS = 4000;
const FLAT_SHIPPING_CENTS = 500;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(503).json({
      error: "STRIPE_SECRET_KEY is not configured on the server."
    });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty." });
    }

    let subtotalCents = 0;
    const line_items = [];

    for (const item of items) {
      const artwork = CATALOG_PRICES[item.id];
      const size = artwork && artwork.sizes[item.sizeId];
      const qty = Math.max(1, Math.min(5, parseInt(item.quantity, 10) || 1));

      if (!artwork || !size) {
        return res.status(400).json({
          error: "Invalid artwork or sold-out edition requested."
        });
      }

      subtotalCents += size.amount * qty;

      line_items.push({
        quantity: qty,
        price_data: {
          currency: "usd",
          unit_amount: size.amount,
          product_data: {
            name: `${artwork.title} (${size.label})`,
            description: `5×7" Smooth Matte Photo Paper · Hand-signed on the back by Zelie Rose`
          }
        }
      });
    }

    const origin =
      process.env.SITE_URL ||
      req.headers.origin ||
      `https://${req.headers.host}`;

    const shippingAmount =
      subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      shipping_address_collection: {
        allowed_countries: ["US"]
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: shippingAmount, currency: "usd" },
            display_name:
              shippingAmount === 0
                ? "Complimentary US Flat-Mailer Shipping (2–4 days prep)"
                : "US Flat-Mailer Shipping (2–4 days prep)"
          }
        }
      ],
      success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/index.html#works`
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return res.status(500).json({ error: "Unable to create checkout session." });
  }
};
