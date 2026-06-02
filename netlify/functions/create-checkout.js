// ============================================================
// Netlify Function: Create Stripe Checkout Session
// Endpoint: POST /api/create-checkout
// ============================================================

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Price IDs for our products (set these in Stripe Dashboard)
const PRICE_IDS = {
  single: process.env.STRIPE_PRICE_SINGLE || 'price_single_blackbook',
  bundle: process.env.STRIPE_PRICE_BUNDLE || 'price_bundle_blackbook',
  bump: process.env.STRIPE_PRICE_BUMP || 'price_bump_pod_launch_kit'
};

exports.handler = async (event) => {
  // Only accept POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { price_id, mode, include_bump, email } = JSON.parse(event.body);
    const siteUrl = process.env.SITE_URL || 'https://signalandscale.com';

    // Build line items based on selection
    const lineItems = [];

    if (mode === 'bundle' || (mode === 'single' && include_bump === 'true')) {
      // Bundle: both products
      lineItems.push({
        price: PRICE_IDS.bundle,
        quantity: 1
      });
    } else if (mode === 'single') {
      // Single: just the Blueprint
      lineItems.push({
        price: PRICE_IDS.single,
        quantity: 1
      });
    }

    // Create the Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: email || undefined,
      success_url: `${siteUrl}/thank-you.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/sales.html`,
      metadata: {
        product: 'ai_brand_blackbook',
        bundle: (lineItems[0]?.price === PRICE_IDS.bundle) ? 'true' : 'false'
      }
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ id: session.id, url: session.url })
    };
  } catch (err) {
    console.error('Create checkout error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to create checkout session' })
    };
  }
};