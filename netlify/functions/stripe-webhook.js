// ============================================================
// Netlify Function: Stripe Webhook Handler
// Endpoint: POST /api/stripe-webhook
// Handles checkout.session.completed to trigger email delivery
// ============================================================

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const sendgrid = require('@sendgrid/mail');

exports.handler = async (event) => {
  // Only accept POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const sig = event.headers['stripe-signature'];

  let stripeEvent;
  try {
    stripeEvent = stripe.webhooks.constructEvent(
      event.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid signature' }) };
  }

  // Handle the event
  if (stripeEvent.type === 'checkout.session.completed') {
    const session = stripeEvent.data.object;
    const email = session.customer_details?.email;
    const name = session.customer_details?.name || 'Valued Customer';
    const isBundle = session.metadata?.bundle === 'true';

    if (!email) {
      console.error('No email found in session');
      return { statusCode: 200, body: JSON.stringify({ received: true }) };
    }

    try {
      // Send delivery email via SendGrid
      sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
      const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'hello@signalandscale.com';

      const downloadLinks = isBundle
        ? '<li><a href="' + process.env.SITE_URL + '/pdfs/the-ai-brand-blackbook.pdf">The AI Brand Blackbook</a></li>' +
          '<li><a href="' + process.env.SITE_URL + '/pdfs/ai-pod-launch-kit.pdf">AI POD Launch Kit</a></li>'
        : '<li><a href="' + process.env.SITE_URL + '/pdfs/the-ai-brand-blackbook.pdf">The AI Brand Blackbook</a></li>';

      const emailContent = {
        to: email,
        from: fromEmail,
        subject: '📥 Your AI Brand Blackbook Download',
        html: `
          <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
            <h1 style="color:#F1641E;">Your Blackbook is Ready!</h1>
            <p>Hi ${name},</p>
            <p>Thank you for your purchase! Here are your download links:</p>
            <ul>${downloadLinks}</ul>
            <hr style="border:1px solid #eee;margin:24px 0;" />
            <h3>📌 Next Steps</h3>
            <ol>
              <li><strong>Start with Section 1</strong> — Learn the operating rules and sprint breakdown</li>
              <li><strong>Complete Section 2</strong> — Run the niche test to find underserved markets</li>
              <li><strong>Build your first brand</strong> — Apply the full workflow from idea to listing</li>
            </ol>
            <p style="color:#6B7280;font-size:0.875rem;">
              Need help? Reply to this email and we'll get back to you within 24 hours.
            </p>
          </div>
        `
      };

      await sendgrid.send(emailContent);

      // Optionally update ConvertKit tag (customer vs prospect)
      if (process.env.CONVERTKIT_API_KEY) {
        const convertkit = require('convertkit-api');
        // Tag as customer in ConvertKit
        await fetch(`https://api.convertkit.com/v3/tags/${process.env.CONVERTKIT_CUSTOMER_TAG_ID}/subscribe`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            api_secret: process.env.CONVERTKIT_API_KEY,
            email: email,
            first_name: name.split(' ')[0]
          })
        });
      }

    } catch (err) {
      console.error('Email delivery failed:', err);
      // Don't return error — Stripe will retry the webhook
    }
  }

  return { statusCode: 200, body: JSON.stringify({ received: true }) };
};