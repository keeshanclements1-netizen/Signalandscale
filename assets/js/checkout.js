// ============================================================
// Etsy Seller Blueprint — Stripe Checkout Integration
// ============================================================

const STRIPE_PUBLISHABLE_KEY = 'pk_test_YOUR_STRIPE_PUBLISHABLE_KEY';
let stripe = null;

document.addEventListener('DOMContentLoaded', function() {
  if (typeof Stripe !== 'undefined') {
    stripe = Stripe(STRIPE_PUBLISHABLE_KEY);
  }

  document.querySelectorAll('.checkout-btn').forEach(btn => {
    btn.addEventListener('click', async function() {
      const mode = this.dataset.mode || 'single';
      const priceId = this.dataset.priceId || 'price_single_blueprint';
      const originalText = this.textContent;

      // Disable button
      this.disabled = true;
      this.innerHTML = '<span class="spinner"></span> Processing...';

      try {
        // Call Netlify Function to create Checkout Session
        const response = await fetch('/api/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode, price_id: priceId })
        });

        if (!response.ok) throw new Error('Failed to create checkout');

        const session = await response.json();

        // Redirect to Stripe Checkout
        if (stripe) {
          const { error } = await stripe.redirectToCheckout({ sessionId: session.id });
          if (error) throw error;
        } else {
          window.location.href = session.url;
        }
      } catch (err) {
        console.error('Checkout error:', err);
        alert('Something went wrong. Please try again.');
        this.disabled = false;
        this.textContent = originalText;
      }
    });
  });
});