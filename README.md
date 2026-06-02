# Signal & Scale — Sales Funnel Website

A complete sales funnel website for The AI Brand Blackbook digital product by Signal & Scale.

## Pages

| URL | File | Purpose |
|-----|------|---------|
| `/` | `index.html` | Landing page — lead magnet opt-in (brand-building checklist) |
| `/blueprint` | `sales.html` | Sales page — AI Brand Blackbook pitch + Stripe checkout |
| `/thank-you` | `thank-you.html` | Post-purchase confirmation |
| `/thank-you-optin` | `thank-you-optin.html` | Post-opt-in confirmation |

## Tech Stack

- **Frontend:** Vanilla HTML + CSS + JavaScript
- **Hosting:** Netlify (free tier)
- **Payments:** Stripe Checkout
- **Email (marketing):** ConvertKit
- **Email (transactional):** SendGrid
- **Serverless:** Netlify Functions (Node.js 18)

## Development

### Prerequisites
- Node.js 18+
- Stripe account
- SendGrid account
- ConvertKit account

### Setup

1. Clone this repo
2. Install dependencies:
   ```bash
   cd netlify/functions
   npm install
   ```
3. Set environment variables in Netlify dashboard:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `SENDGRID_API_KEY`
   - `SENDGRID_FROM_EMAIL`
   - `CONVERTKIT_API_KEY`
   - `CONVERTKIT_CUSTOMER_TAG_ID`
   - `SITE_URL`

### Deploy

Push to GitHub → Netlify auto-deploys from `main` branch.

## Project Structure

```
├── index.html              # Landing page (opt-in)
├── sales.html              # Sales/product page
├── thank-you.html          # Post-purchase page
├── thank-you-optin.html    # Post-opt-in page
├── 404.html                # Custom 404
├── assets/
│   ├── css/style.css       # All styles
│   ├── js/checkout.js      # Stripe integration
│   └── images/             # Visual assets
├── pdfs/                   # Deliverable PDF files
├── netlify/functions/      # Serverless backend
│   ├── create-checkout.js  # Stripe Checkout session
│   └── stripe-webhook.js  # Post-purchase automation
├── netlify.toml            # Netlify config
└── package.json            # Function dependencies
```