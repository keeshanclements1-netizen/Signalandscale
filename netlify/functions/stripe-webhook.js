// ============================================================
// Netlify Function: Stripe Webhook Handler
// Endpoint: POST /api/stripe-webhook
// Handles checkout.session.completed → send delivery email
// ============================================================

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const sendgrid = require('@sendgrid/mail');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const sig = event.headers['stripe-signature'];

  let stripeEvent;
  try {
    stripeEvent = stripe.webhooks.constructEvent(event.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid signature' }) };
  }

  if (stripeEvent.type === 'checkout.session.completed') {
    const session = stripeEvent.data.object;
    const email = session.customer_details?.email;
    const name = session.customer_details?.name || 'Valued Customer';
    const isBundle = session.metadata?.bundle === 'true';

    if (!email) return { statusCode: 200, body: JSON.stringify({ received: true }) };

    try {
      // Send delivery email via SendGrid
      sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
      const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'hello@etsysellerblueprint.com';

      const downloadLinks = isBundle
        ? '<li><a href="' + process.env.SITE_URL + '/pdfs/etsy-seller-blueprint.pdf">Etsy Seller Blueprint</a></li>' +
          '<li><a href="' + process.env.SITE_URL + '/pdfs/etsy-seo-mastery-guide.pdf">Etsy SEO Mastery Guide</a></li>'
        : '<li><a href="' + process.env.SITE_URL + '/pdfs/etsy-seller-blueprint.pdf">Etsy Seller Blueprint</a></li>';

      await sendgrid.send({
        to: email,
        from: fromEmail,
        subject: '📥 Your Etsy Seller Blueprint Download',
        html: `
          <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
            <h1 style="color:#F1641E;">Your Blueprint is Ready!</h1>
            <p>Hi ${name},</p>
            <p>Thank you for your purchase! Here are your download links:</p>
            <ul>${downloadLinks}</ul>
            <hr style="border:1px solid #eee;margin:24px 0;" />
            <h3>📌 Next Steps</h3>
            <ol>
              <li><strong>Start with Module 1</strong> — Set up your shop foundation</li>
              <li><strong>Complete Module 2</strong> — Implement the SEO strategy</li>
              <li><strong>Publish your first listings</strong> — Use the templates provided</li>
            </ol>
            <p style="color:#6B7280;font-size:0.875rem;">Need help? Reply to this email.</p>
          </div>
        `
      });
    } catch (err) {
      console.error('Delivery email failed:', err);
    }
  }

  return { statusCode: 200, body: JSON.stringify({ received: true }) };
};