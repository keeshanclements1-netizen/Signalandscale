// ============================================================
// Netlify Function: Create Stripe Checkout Session
// Endpoint: POST /api/create-checkout
// ============================================================

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { price_id, mode, email } = JSON.parse(event.body);
    const siteUrl = process.env.SITE_URL || 'https://etsysellerblueprint.com';

    const lineItems = [];

    if (mode === 'bundle') {
      lineItems.push({ price: process.env.STRIPE_PRICE_BUNDLE || 'price_bundle', quantity: 1 });
    } else {
      lineItems.push({ price: process.env.STRIPE_PRICE_SINGLE || 'price_single', quantity: 1 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: email || undefined,
      success_url: `${siteUrl}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/blueprint`,
      metadata: { product: 'etsy_seller_blueprint', bundle: mode === 'bundle' ? 'true' : 'false' }
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ id: session.id, url: session.url })
    };
  } catch (err) {
    console.error('Create checkout error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to create checkout session' }) };
  }
};