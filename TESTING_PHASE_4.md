# Phase 4 Testing Guide: Billing + Plan Limits

## What Was Built in Phase 4

### Billing System

- **Stripe Integration**: Checkout sessions and customer portal
- **Webhook Handler**: Automatic subscription updates from Stripe
- **Pricing Page**: Monthly/yearly toggle with feature comparison
- **Billing Management**: Manage Billing button for Pro users, Upgrade button for Free users

### Plan Enforcement

- **Resume Limits**: Free = 1 resume, Pro = unlimited
- **Template Access**: Free = 2 templates (Classic, ATS), Pro = all 4 templates
- **Visual Indicators**: Locked templates, upgrade prompts, plan badges
- **PDF Watermark**: Free users get watermark on exported PDFs, Pro users don't

### Dashboard Enhancements

- **Plan Badge**: Shows current plan (Free/Pro) in header
- **Plan Info Banner**: Shows usage and upgrade prompt for free users
- **Billing Button**: Context-aware button (Upgrade/Manage Billing)

## Prerequisites for Testing

### 1. Stripe Setup (Required)

You need to set up Stripe before testing payments:

1. **Create Stripe Account** (if you haven't):
   - Go to https://stripe.com
   - Sign up for a free account
   - Use test mode (no real money)

2. **Get API Keys**:
   - Dashboard → Developers → API Keys
   - Copy "Secret key" (starts with `sk_test_`)
   - Copy "Publishable key" (starts with `pk_test_`)

3. **Create Products & Prices**:

   **Product: Resume Builder Pro**
   - Dashboard → Products → Add Product
   - Name: "Resume Builder Pro"
   - Description: "Unlimited resumes, all templates, no watermark"

   **Prices:**
   - Monthly: $9.99/month (recurring)
     - Copy the Price ID (starts with `price_`)
   - Yearly: $99.99/year (recurring)
     - Copy the Price ID

4. **Update .env file**:

```env
# Replace these with your actual Stripe keys
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here

# Replace with your actual Price IDs
STRIPE_PRICE_ID_PRO_MONTHLY=price_your_monthly_price_id
STRIPE_PRICE_ID_PRO_YEARLY=price_your_yearly_price_id

# For webhooks (get this after setting up webhook endpoint)
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

5. **Set up Webhook Endpoint** (for local testing):
   - Install Stripe CLI: https://stripe.com/docs/stripe-cli
   - Run: `stripe login`
   - Forward webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
   - Copy the webhook signing secret (starts with `whsec_`)
   - Add to .env as `STRIPE_WEBHOOK_SECRET`

### 2. Database Check

Ensure your subscription is properly created:

```sql
-- Check if you have a subscription record
SELECT * FROM subscriptions WHERE user_id = 'your_user_id';

-- If not, it will be auto-created when you access the app
```

## Testing Checklist

### Part 1: Free Plan Behavior

#### 1. Resume Limit (Free Plan)

- [ ] Log in as a new/free user
- [ ] Go to dashboard
- [ ] Create your first resume → Should succeed
- [ ] Try to create a second resume → Should show error:
  ```
  "Free plan limit: 1 resume. Upgrade to Pro for unlimited resumes."
  ```
- [ ] Verify button shows upgrade prompt

#### 2. Template Access (Free Plan)

- [ ] Open a resume in editor
- [ ] Go to Template section
- [ ] **Classic template** → Should be selectable ✓
- [ ] **ATS template** → Should be selectable ✓
- [ ] **Modern template** → Should show lock icon 🔒
- [ ] **Minimal template** → Should show lock icon 🔒
- [ ] Click on locked template → Nothing happens (disabled)
- [ ] See message: "Upgrade to Pro to unlock Modern and Minimal templates"

#### 3. Template Selection Persistence

- [ ] Select "Classic" template
- [ ] Refresh page
- [ ] Verify "Classic" is still selected
- [ ] Switch to "ATS"
- [ ] Verify preview updates

### Part 2: Pricing Page

#### 4. Navigate to Pricing

- [ ] Go to `/pricing` page
- [ ] Verify both Free and Pro cards displayed
- [ ] Current plan should show "Current Plan" button

#### 5. Billing Cycle Toggle

- [ ] Toggle between "Monthly" and "Yearly"
- [ ] Verify prices update:
  - Monthly: $9.99/month
  - Yearly: $99.99/year
- [ ] Yearly should show "Save 17%" badge
- [ ] Verify savings text: "Save $20/year"

#### 6. Feature Comparison

Verify Free plan shows:

- [ ] ✓ 1 resume
- [ ] ✓ 2 templates (Classic, ATS)
- [ ] ✓ PDF export with watermark
- [ ] ✗ No AI features

Verify Pro plan shows:

- [ ] ✓ **Unlimited** resumes
- [ ] ✓ **All** templates (Modern, Minimal + more)
- [ ] ✓ **No watermark** on PDFs
- [ ] ✓ **AI features** (coming soon)

### Part 3: Stripe Checkout (Test Mode)

#### 7. Initiate Checkout

- [ ] Click "Upgrade to Pro" button (Monthly or Yearly)
- [ ] Should redirect to Stripe Checkout page
- [ ] Verify correct amount shown
- [ ] Verify product name: "Resume Builder Pro"

#### 8. Test Card Numbers

Use Stripe's test cards:

**Successful Payment:**

- Card: `4242 4242 4242 4242`
- Expiry: Any future date (e.g., 12/34)
- CVC: Any 3 digits (e.g., 123)
- ZIP: Any 5 digits (e.g., 12345)

**Other Test Scenarios:**

- Declined card: `4000 0000 0000 0002`
- Requires authentication: `4000 0025 0000 3155`
- Insufficient funds: `4000 0000 0000 9995`

#### 9. Complete Checkout

- [ ] Enter test card: `4242 4242 4242 4242`
- [ ] Fill in test details
- [ ] Click "Pay"
- [ ] Should redirect to `/dashboard?upgrade=success`
- [ ] Verify success message (if implemented)

### Part 4: Pro Plan Features

#### 10. Verify Upgrade

- [ ] Refresh dashboard
- [ ] Check database:
  ```sql
  SELECT plan, status FROM subscriptions WHERE user_id = 'your_user_id';
  ```
- [ ] Should show `plan = 'pro'` and `status = 'active'`

#### 11. Unlimited Resumes

- [ ] Try to create multiple resumes
- [ ] Should succeed without any limits
- [ ] Create 3-5 resumes to verify

#### 12. All Templates Unlocked

- [ ] Open any resume editor
- [ ] Go to Template section
- [ ] All 4 templates should be selectable:
  - [ ] Classic ✓
  - [ ] Modern ✓ (now unlocked)
  - [ ] Minimal ✓ (now unlocked)
  - [ ] ATS ✓
- [ ] No lock icons should appear
- [ ] Upgrade message should be hidden

#### 13. Template Switching

- [ ] Switch to Modern template
- [ ] Verify preview updates with colored header
- [ ] Switch to Minimal template
- [ ] Verify preview updates with centered layout
- [ ] All should work smoothly

### Part 5: Dashboard UI Enhancements

#### 14. Plan Badge

- [ ] Check dashboard header
- [ ] Free users: Badge shows "Free" with gray styling
- [ ] Pro users: Badge shows "✨ Pro" with gradient purple-blue styling
- [ ] Badge appears next to "My Resumes" heading

#### 15. Plan Info Banner (Free Users Only)

- [ ] Sign in as free user with 0 resumes
- [ ] Verify banner shows: "📝 You're on the Free Plan"
- [ ] Shows "1 resume remaining"
- [ ] Shows "Upgrade to Pro" button
- [ ] Create 1 resume
- [ ] Banner updates to: "🚀 You've reached your free plan limit"
- [ ] Message explains Pro benefits
- [ ] Upgrade as Pro user
- [ ] Banner should NOT appear (only for free users)

#### 16. Billing Button

**Free User:**

- [ ] Button shows "Upgrade to Pro"
- [ ] Blue background color
- [ ] Click redirects to `/pricing`

**Pro User:**

- [ ] Button shows "Manage Billing"
- [ ] Blue background color
- [ ] Click opens Stripe Customer Portal
- [ ] Portal shows subscription, payment method, billing history

### Part 6: PDF Watermark Testing

#### 17. Free User PDF Export

- [ ] Create a resume as free user
- [ ] Add content and style it
- [ ] Click "Export PDF" button
- [ ] Open the downloaded PDF
- [ ] Check bottom-right corner
- [ ] Should see watermark: "Created with Resume Builder - Upgrade to remove"
- [ ] Watermark should be semi-transparent
- [ ] Should not obstruct main content

#### 18. Pro User PDF Export

- [ ] Upgrade to Pro
- [ ] Open any resume
- [ ] Click "Export PDF"
- [ ] Open the downloaded PDF
- [ ] Verify NO watermark appears anywhere
- [ ] PDF should be clean and professional

### Part 7: Stripe Customer Portal

#### 15. Webhook Events

**Prerequisites:**

- Stripe CLI running: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Webhook secret in .env

**Test Scenarios:**

A. **Subscription Created**

- [ ] Complete a test checkout
- [ ] Check Stripe CLI logs for `customer.subscription.created`
- [ ] Verify database updated with Pro plan

B. **Subscription Updated**

- [ ] In Stripe Dashboard → Customers → your test customer
- [ ] Click subscription → Update
- [ ] Change something (e.g., quantity, if applicable)
- [ ] Check webhook logs
- [ ] Verify database reflects change

C. **Payment Succeeded**

- [ ] Checkout creates `invoice.payment_succeeded` event
- [ ] Verify status remains `active`

D. **Subscription Canceled**

- [ ] In Customer Portal (or Dashboard)
- [ ] Cancel subscription
- [ ] Check webhook: `customer.subscription.deleted`
- [ ] Verify database:
  ```sql
  SELECT plan, status FROM subscriptions WHERE user_id = 'your_user_id';
  -- Should show plan = 'free', status = 'canceled'
  ```

#### 16. Failed Payment Simulation

- [ ] Use card: `4000 0000 0000 0341` (attaching fails)
- [ ] Check `invoice.payment_failed` webhook
- [ ] Status should update to `past_due`

### Part 9: Edge Cases

#### 17. Multiple Users

- [ ] Create second account
- [ ] Verify they get Free plan by default
- [ ] First user's Pro plan should not affect second user

#### 18. Session Expiry

- [ ] Upgrade to Pro
- [ ] Log out
- [ ] Log back in
- [ ] Verify still on Pro plan

#### 19. Template Selection Validation

- [ ] As Free user, manually try to set template to "modern"
      (e.g., by manipulating form data)
- [ ] Should be prevented by server-side validation

#### 20. Cancel and Resubscribe

- [ ] Cancel Pro subscription
- [ ] Verify downgraded to Free
- [ ] Try to use Modern template → Should be locked
- [ ] Subscribe again
- [ ] Verify upgraded back to Pro
- [ ] Modern template should unlock

## Expected Results Summary

### Free Plan

- ✅ Can create 1 resume
- ✅ Can use Classic & ATS templates
- ❌ Cannot create 2nd resume (shows upgrade prompt)
- ❌ Cannot use Modern or Minimal templates (locked with 🔒)

### Pro Plan

- ✅ Can create unlimited resumes
- ✅ Can use all 4 templates
- ✅ No upgrade prompts or limits

### Stripe Integration

- ✅ Checkout redirects to Stripe
- ✅ Test card processing works
- ✅ Returns to app after payment
- ✅ Webhooks update database automatically

## Common Issues & Fixes

### "Upgrade button does nothing"

- Check browser console for errors
- Verify Stripe keys in .env
- Ensure keys are `pk_test_` and `sk_test_` (test mode)

### "Webhook not receiving events"

- Ensure Stripe CLI is running: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Check webhook secret matches .env
- Look for errors in server logs

### "Still showing Free after payment"

- Check Stripe CLI for webhook events
- Verify webhook returned 200 status
- Check database:
  ```sql
  SELECT * FROM subscriptions WHERE user_id = 'your_user_id';
  ```
- If status is wrong, manually update:
  ```sql
  UPDATE subscriptions SET plan = 'pro', status = 'active' WHERE user_id = 'your_user_id';
  ```

### "Templates still locked after upgrade"

- Hard refresh browser (Ctrl+F5)
- Check if plan is actually "pro" in database
- Verify template selector is receiving correct plan prop

### "Price IDs not found"

- Ensure you created products in Stripe Dashboard
- Copy exact Price IDs to .env
- Restart dev server after updating .env

## Testing Shortcuts

### Quick Database Queries

```sql
-- Set user to Pro (for testing)
UPDATE subscriptions SET plan = 'pro', status = 'active' WHERE user_id = 'your_user_id';

-- Set user to Free (for testing)
UPDATE subscriptions SET plan = 'free', status = 'active' WHERE user_id = 'your_user_id';

-- Check current plan
SELECT users.email, subscriptions.plan, subscriptions.status
FROM users
LEFT JOIN subscriptions ON users.id = subscriptions.user_id;

-- Delete all resumes (to test resume limit)
DELETE FROM resumes WHERE user_id = 'your_user_id';
```

## What's Completed in Phase 4

- ✅ Stripe checkout integration
- ✅ Subscription webhooks
- ✅ Pricing page with monthly/yearly toggle
- ✅ Resume limits (Free = 1, Pro = unlimited)
- ✅ Template access control (Free = 2, Pro = all 4)
- ✅ Visual template locks
- ✅ Plan badge in dashboard header
- ✅ Plan info banner for free users
- ✅ Billing button (Upgrade/Manage Billing)
- ✅ PDF watermark for free tier
- ✅ Customer portal access for Pro users

## What's Not Yet Implemented

- [ ] AI features (Phase 5)
- [ ] Email notifications for subscription events
- [ ] Proration handling for mid-cycle upgrades

## Success Criteria

Phase 4 is successful when:

- ✅ Free users are limited to 1 resume
- ✅ Free users can only use Classic & ATS templates
- ✅ Free tier PDFs include watermark
- ✅ Pro users have unlimited resumes
- ✅ Pro users can use all templates
- ✅ Pro tier PDFs have no watermark
- ✅ Stripe checkout completes successfully
- ✅ Webhooks automatically update subscriptions
- ✅ Plan changes take effect immediately
- ✅ Template locks work correctly
- ✅ Dashboard shows plan badge and info banner
- ✅ Billing management button works for Pro users

## Next Steps

After Phase 4 testing passes:

- Proceed to Phase 5: AI Features (resume content suggestions, keyword optimization)
- Phase 6: Polish & Deploy
