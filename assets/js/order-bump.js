// ============================================================
// Etsy Seller Blueprint — Order Bump Toggle
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
  const bumpCheckbox = document.getElementById('order-bump');
  const bumpTotal = document.getElementById('bump-total');
  const bundleBtn = document.querySelector('.pricing-card.featured .checkout-btn');

  if (!bumpCheckbox || !bumpTotal || !bundleBtn) return;

  function updateBumpUI() {
    if (bumpCheckbox.checked) {
      bumpTotal.textContent = '$27';
      bundleBtn.textContent = 'Get the Bundle — $27';
      bundleBtn.dataset.mode = 'bundle';
      bundleBtn.dataset.priceId = 'price_bundle';
    } else {
      bumpTotal.textContent = '$17';
      bundleBtn.textContent = 'Get the Blueprint — $17';
      bundleBtn.dataset.mode = 'single';
      bundleBtn.dataset.priceId = 'price_single_blueprint';
    }
  }

  bumpCheckbox.addEventListener('change', updateBumpUI);
});