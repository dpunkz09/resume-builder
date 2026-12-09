# Stripe Webhook Setup for Local Development

## Problem

After successful Stripe payment, you're redirected to the dashboard but still show as FREE. This happens because the webhook isn't reaching your app to update the subscription.

## Solution: Set Up Stripe CLI

### Step 1: Install Stripe CLI

**Ubuntu/Debian:**

```bash
# Add Stripe package repository
curl -s https://packages.stripe.dev/api/security/keypair/stripe-cli-gpg/public | gpg --dearmor | sudo tee /usr/share/keyrings/stripe.gpg
echo "deb [signed-by=/usr/share/keyrings/stripe.gpg] https://packages.stripe.dev/stripe-cli-debian-local stable main" | sudo tee -a /etc/apt/sources.list.d/stripe.list

# Update package list and install
sudo apt update
sudo apt install stripe
```

**Ubuntu/Debian (Alternative - Manual Download):**

```bash
# Download the latest release
wget https://github.com/stripe/stripe-cli/releases/download/v1.19.4/stripe_1.19.4_linux_x86_64.tar.gz

# Extract
tar -xvf stripe_1.19.4_linux_x86_64.tar.gz

# Move to bin
sudo mv stripe /usr/local/bin/

# Verify installation
stripe --version
```

**Windows (PowerShell):**

```powershell
# Using Scoop (recommended)
scoop bucket add stripe https://github.com/stripe/scoop-stripe-cli.git
scoop install stripe

# OR download directly from:
# https://github.com/stripe/stripe-cli/releases/latest
```

**macOS:**

```bash
# Using Homebrew
brew install stripe/stripe-cli/stripe
```

### Step 2: Login to Stripe

```bash
stripe login
```

This opens a browser to authorize the CLI with your Stripe account.

### Step 3: Forward Webhooks to Your Local Server

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

**You'll see output like this:**

```
> Ready! Your webhook signing secret is whsec_1234567890abcdef... (^C to quit)
```

**IMPORTANT:** Copy the webhook secret that starts with `whsec_`

### Step 4: Update Your .env File

Replace this line in `.env`:

```env
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

With the actual secret from Step 3:

```env
STRIPE_WEBHOOK_SECRET=whsec_1234567890abcdef...
```

### Step 5: Restart Your Dev Server

```bash
# Stop your dev server (Ctrl+C)
# Start it again
npm run dev
```

### Step 6: Test Again

1. Keep the Stripe CLI running (don't close the terminal)
2. Go to `/pricing` in your app
3. Click "Upgrade to Pro"
4. Complete checkout with test card: `4242 4242 4242 4242`
5. Watch the Stripe CLI terminal - you should see webhook events like:

   ```
   --> customer.subscription.created
   <-- [200] POST http://localhost:3000/api/webhooks/stripe
   ```

6. After redirect to dashboard, you should now see "✨ Pro" badge

## Troubleshooting

### Still showing FREE after payment?

Check the Stripe CLI output:

- ✅ Shows `[200]` - Good! Webhook is working
- ❌ Shows `[400]` or `[500]` - Check server console for errors
- ❌ No webhook events - Stripe CLI might not be running

### Check Database Manually

```sql
SELECT * FROM subscriptions WHERE user_id = 'your-user-id';
```

If plan is still 'free', the webhook didn't update it.

### Manual Fix (Temporary)

If you just need to test Pro features right now:

```sql
UPDATE subscriptions
SET plan = 'pro', status = 'active'
WHERE user_id = 'your-user-id';
```

Then refresh the dashboard.

## For Production Deployment

When deploying to production (Vercel, etc.):

1. Go to Stripe Dashboard → Developers → Webhooks
2. Click "Add endpoint"
3. Enter your production URL: `https://your-domain.com/api/webhooks/stripe`
4. Select events to listen for:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the signing secret (starts with `whsec_`)
6. Add to production environment variables

## Why This Happens

**The Flow:**

1. User clicks "Upgrade" → Stripe Checkout
2. Payment succeeds → Stripe sends webhook to your server
3. Webhook updates database: `plan = 'pro'`
4. User redirected to dashboard → Sees Pro features

**Without webhook secret:**

- Stripe sends the webhook ❌ (security check fails)
- Database never updates ❌
- User stays on Free plan ❌

**With webhook secret:**

- Stripe sends the webhook ✅
- Server verifies signature ✅
- Database updates to Pro ✅
- User sees Pro features ✅
