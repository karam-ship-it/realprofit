# Real Profit — setup guide

This is written for zero coding experience. Follow it in order. Come back to me
in chat any time something doesn't match what you see on screen.

## 1. Install Node.js (one-time, ~5 min)

Go to https://nodejs.org and download the "LTS" version. Install it like any
other app (click Next through the installer).

## 2. Open a terminal in this folder

- **Windows**: open the `realprofit` folder in File Explorer, click the
  address bar, type `cmd`, press Enter

## 3. Install the project's dependencies

In the terminal, type:

```
npm install
```

Wait for it to finish (a minute or two).

## 4. Create your accounts and get your keys

You need four free accounts:

1. **console.anthropic.com** — create an API key under "API Keys". This is
   what powers the AI insights. (Note: this uses pay-as-you-go credits, not
   a subscription — a few dollars will last a long time at this app's scale.)
2. **supabase.com** — create a new project. This is your database (where
   entries get stored).
3. **clerk.com** — create a new application, name it "Real Profit". This
   handles login/signup.
4. **stripe.com** — create an account. This is what actually charges people.
   Stripe takes about 2.9% + $0.30 per payment — that's it, no monthly fee.

## 5. Set up the database

In your Supabase project, go to the SQL Editor, open the file
`supabase/schema.sql` from this project, paste its contents in, and click
Run. This creates the `entries` table.

## 6. Add your secret keys

Make a copy of `.env.local.example` in this folder and rename the copy to
`.env.local`. Open it in any text editor and fill in each value:

- `ANTHROPIC_API_KEY` — console.anthropic.com → API Keys
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project → Settings → API
- `SUPABASE_SERVICE_ROLE_KEY` — same page, "service_role" key (keep this
  secret — it has full database access)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` — clerk.com
  dashboard → API Keys
- `STRIPE_SECRET_KEY` — dashboard.stripe.com → Developers → API Keys →
  "Secret key" (use the **test mode** one first, switch to live mode once
  you're ready to take real payments)
- `STRIPE_PRICE_ID` and `STRIPE_WEBHOOK_SECRET` — see step 7 below, you'll
  come back and fill these in after deploying

Save the file. Never share this file or paste its contents in chat.

## 7. Set up your $7.99/mo subscription price

1. In Stripe, go to Product catalog → "Add product". Name it "Real Profit
   Pro", set price to $7.99, recurring monthly. Save, then copy the
   **Price ID** (starts with `price_...`) into `STRIPE_PRICE_ID` in
   `.env.local`.
2. Webhooks need a real internet address, so this part happens after step 9
   (deploying). Once you have a live `realprofit.vercel.app` URL: in Stripe,
   go to Developers → Webhooks → "Add endpoint". Set the URL to
   `https://YOUR-LIVE-URL/api/stripe/webhook`, and select these events:
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`. After creating it, copy the "Signing
   secret" into `STRIPE_WEBHOOK_SECRET` — both in your `.env.local` (for
   testing) and in Vercel's Environment Variables (for the live site).

## 8. Run it locally

In the terminal:

```
npm run dev
```

Open http://localhost:3000. Sign up, log a sale, and check the dashboard.

## 9. Put it on the internet

1. Create a free GitHub account if you haven't (github.com)
2. Create a new repository called `realprofit`
3. In your terminal, inside this folder, run:
   ```
   git init
   git add .
   git commit -m "first version"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/realprofit.git
   git push -u origin main
   ```
4. Go to vercel.com → "Add New Project" → import the `realprofit` repo
5. Before clicking Deploy, add the same keys from your `.env.local` file
   under "Environment Variables"
6. Click Deploy — in about a minute you'll get a live link like
   `realprofit.vercel.app`

## 10. Mobile app (later step)

Once the web version is tested and people are actually using it, we can
wrap it with Expo/React Native for the App Store — no point paying Apple's
$99/yr developer fee before the core product is validated.

---

If any step errors out, copy the exact error message back to me in chat
(not your `.env.local` contents) and I'll help you fix it.
