# DeltaX - Pricing & Subscription Model Documentation

## Overview

DeltaX implements a freemium subscription model with a 7-day free trial, allowing users to test the platform before upgrading to the Pro plan. The system uses Razorpay for payment processing and includes comprehensive trial management, subscription tracking, and access control.

## Subscription Plans

### Free Plan (Trial)
- **Duration**: 7 days from account creation
- **Features**: Full access to all platform features during trial period
- **Limitations**: After 7 days, access is restricted until upgrade

### Pro Plan
- **Price**: ₹499/month (INR)
- **Features**: 
  - Unlimited projects & issues
  - GitHub integration
  - Team collaboration
  - Priority support
- **Payment**: Monthly recurring via Razorpay

## Architecture Overview

### Frontend Components

#### 1. TrialBanner Component (`/client/src/components/TrialBanner.js`)
- **Purpose**: Displays trial status and upgrade prompts
- **Visibility**: Hidden on auth pages (`/`, `/login`, `/register`)
- **Logic**:
  - Fetches subscription status from `/api/subscription/status`
  - Shows days remaining with color-coded urgency (red ≤ 2 days, amber ≤ 5 days, indigo > 5 days)
  - Hidden for pro users and during loading
  - Includes "Upgrade Now" button linking to `/pricing`

#### 2. PaywallModal Component (`/client/src/components/PaywallModal.js`)
- **Purpose**: Blocks access when trial expires
- **Trigger**: Automatically shows when `trialExpired` is true and user is not on Pro plan
- **Features**:
  - Displays trial expiration message
  - Lists Pro plan benefits
  - Integrates with Razorpay for immediate upgrade
  - Shows pricing: ₹499/month

#### 3. ConditionalNavbar Component (`/client/src/components/ConditionalNavbar.jsx`)
- **Purpose**: Controls navbar visibility
- **Hidden on**: `/`, `/login`, `/register`
- **Trial Display**: Shows remaining trial days with upgrade link

#### 4. Layout Integration (`/client/src/app/layout.js`)
- **Fixed Header**: Contains both navbar and trial banner
- **Z-index Management**: Ensures proper layering (z-index: 50)
- **Content Spacing**: Main content padded with 120px to avoid overlap

### Backend Implementation

#### 1. User Model (`/server/models/User.js`)
```javascript
{
  plan: { type: String, enum: ["free", "pro"], default: "free" },
  trialStartDate: { type: Date, default: Date.now },
  subscriptionId: { type: String },
  subscriptionStatus: { type: String }
}
```

#### 2. Subscription Controller (`/server/controllers/subscriptionController.js`)

**Endpoints:**
- `GET /api/subscription/status` - Returns current subscription status
- `POST /api/subscription/create-order` - Creates Razorpay payment order
- `POST /api/subscription/verify` - Verifies payment and upgrades account

**Key Logic:**
- Calculates trial expiration (7 days from `trialStartDate`)
- Returns `daysLeft`, `plan`, `trialExpired`, `subscriptionStatus`
- Creates Razorpay orders for ₹499 (49900 paise)
- Verifies payment signatures using HMAC-SHA256
- Updates user plan to "pro" on successful payment

#### 3. Trial Middleware (`/server/middleware/trialMiddleware.js`)
- **Purpose**: Protects routes based on subscription status
- **Applied to**: `/api/projects` and other protected routes
- **Logic**:
  - Pro users always pass through
  - Free users within 7-day trial period pass through
  - Users with expired trials receive 403 Forbidden response
  - Handles existing users without `trialStartDate` by setting current date

#### 4. Subscription Routes (`/server/routes/subscriptionRoutes.js`)
```javascript
router.get("/status", protect, getSubscriptionStatus);
router.post("/create-order", protect, createOrder);
router.post("/verify", protect, verifyPayment);
```

## User Journey

### 1. New User Registration
1. User creates account (email/password or Google OAuth)
2. `trialStartDate` set to current date
3. `plan` defaults to "free"
4. Full access granted for 7 days

### 2. During Trial Period
1. TrialBanner shows remaining days
2. Navbar displays trial countdown
3. All features accessible
4. User can upgrade anytime via banner/navbar links

### 3. Trial Expiration
1. PaywallModal automatically appears on next page load
2. API calls blocked by `trialMiddleware`
3. User must upgrade to continue using platform

### 4. Upgrade Process
1. User clicks "Upgrade Now" (₹499/month)
2. Frontend calls `/api/subscription/create-order`
3. Razorpay payment modal opens
4. After successful payment, `/api/subscription/verify` updates user plan
5. Page reloads, user now has Pro access

## API Responses

### Subscription Status Response
```json
{
  "plan": "free",
  "trialExpired": false,
  "daysLeft": 5,
  "subscriptionStatus": null
}
```

### Create Order Response
```json
{
  "id": "order_123456789",
  "amount": 49900,
  "currency": "INR",
  "receipt": "receipt_userId"
}
```

### Payment Verification Response
```json
{
  "message": "Payment verified, plan upgraded to Pro!"
}
```

## Environment Variables Required

### Frontend
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` - Razorpay public key

### Backend
- `RAZORPAY_KEY_ID` - Razorpay public key
- `RAZORPAY_KEY_SECRET` - Razorpay secret key

## Security Considerations

1. **Payment Verification**: Uses HMAC-SHA256 signature verification
2. **Route Protection**: All subscription endpoints require authentication
3. **Trial Enforcement**: Middleware prevents API access after expiration
4. **User Data Validation**: Proper user authentication before subscription operations

## Error Handling

- **Invalid Payment Signature**: Returns 400 status
- **User Not Found**: Returns 401 status
- **Trial Expired**: Returns 403 with `trialExpired: true`
- **Payment Processing Errors**: Proper try-catch blocks with user feedback

## Future Enhancements

1. **Annual Plans**: Add yearly subscription options
2. **Team Plans**: Multi-user subscription management
3. **Usage Analytics**: Track feature usage for plan optimization
4. **Promotional Codes**: Discount code system
5. **Webhook Integration**: Real-time payment status updates from Razorpay
6. **Subscription Management**: Cancel/pause/upgrade functionality

## Testing Considerations

1. **Trial Period Simulation**: Test different trial expiration scenarios
2. **Payment Flow Testing**: Use Razorpay test mode
3. **Edge Cases**: Handle network failures during payment
4. **Concurrent Access**: Ensure race conditions don't occur during upgrade
5. **Database Integrity**: Verify subscription state consistency

## Support & Monitoring

1. **Payment Failures**: Log and monitor failed transactions
2. **Trial Conversion**: Track trial-to-paid conversion rates
3. **User Feedback**: Collect upgrade experience feedback
4. **Revenue Tracking**: Monitor subscription revenue metrics
