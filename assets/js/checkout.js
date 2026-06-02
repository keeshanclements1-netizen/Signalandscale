/* ============================================================
   Etsy Seller Blueprint - Checkout Integration
   Uses Stripe Checkout for payment processing
   ============================================================ */

// Stripe publishable key — set this in production
const STRIPE_PUBLISHABLE_KEY = 'pk_test_YOUR_STRIPE_PUBLISHABLE_KEY';

// Initialize Stripe
let stripe = null;

document.addEventListener('DOMContentLoaded', function() {
  if (typeof Stripe !== 'undefined') {
    stripe = Stripe(STRIPE_PUBLISHABLE_KEY);
  }

  // Handle checkout form submissions
  document.querySelectorAll('form[id^="checkout-"]').forEach(form => {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();

      const btn = this.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Processing...';

      try {
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        // Call our Netlify Function to create a Checkout Session
        const response = await fetch('/api/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        if (!response.ok) {
          throw new Error('Failed to create checkout session');
        }

        const session = await response.json();

        // Redirect to Stripe Checkout
        if (stripe) {
          const { error } = await stripe.redirectToCheckout({
            sessionId: session.id
          });
          if (error) throw error;
        } else {
          // Fallback: direct redirect
          window.location.href = session.url;
        }
      } catch (err) {
        console.error('Checkout error:', err);
        alert('Something went wrong. Please try again.');
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  });
});