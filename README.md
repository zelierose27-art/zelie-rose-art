# Atelier Sora — Minimalist Fine Art Print Gallery

A minimalist, gallery-style art print storefront with limited-edition numbering, sold-out archive badges, an About the Artist & Studio page, a persistent shopping bag, and ready-to-connect **Stripe Checkout**.

## Quick Preview (No Build Tools Needed)

You can preview the entire site immediately by double-clicking `index.html` in your file explorer.
- Browse works, filter by collection or availability
- Open any print to inspect its limited-edition count, toggle Unframed / Framed preview, choose a print size, and add to bag
- Test the checkout flow in built-in Preview Mode

## Customizing Your Art Prints

1. **Add your own artwork images:** Drop your `.jpg`, `.png`, or `.webp` files into `assets/prints/` (and your studio photo into `assets/studio/`).
2. **Edit your catalog:** Open `js/catalog.js` to change your studio name, artwork titles, descriptions, prices, edition sizes (`editionTotal`), and remaining stock (`editionRemaining`).
   - Set `editionRemaining: 0` to mark an edition as **Sold Out** (automatically displays the Sold Out badge and switches the Add to Bag button to a release waitlist).
3. **Personalize your bio:** Edit `about.html` with your artist story, exhibitions, and studio contact email.

## Connecting Live Stripe Checkout (2 Minutes)

The site includes a production-ready serverless Stripe Checkout endpoint at `api/create-checkout-session.js` that validates all prices server-side.

1. Create a free account at [stripe.com](https://stripe.com) and copy your **Secret Key** (`sk_test_...` for testing or `sk_live_...` for live sales).
2. Deploy this folder to **Vercel** (drag-and-drop or push to GitHub and import at [vercel.com](https://vercel.com)).
3. In Vercel, go to **Settings → Environment Variables** and add:
   - `STRIPE_SECRET_KEY` = your Stripe secret key
   - `SITE_URL` = your live domain (e.g., `https://yourstudio.com`)
4. Make sure any price changes you make in `js/catalog.js` are also reflected in `CATALOG_PRICES` inside `api/create-checkout-session.js`.

Once deployed with `STRIPE_SECRET_KEY`, clicking **Proceed to Stripe Checkout** automatically redirects collectors to your hosted Stripe payment page!
