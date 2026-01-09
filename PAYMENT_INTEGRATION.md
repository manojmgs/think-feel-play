# Think-Feel-Play: Payment Integration Technical Documentation

## Overview
This document outlines the architecture and implementation of the payment system within Think-Feel-Play. The system is designed to be location-aware, offering localized payment methods to enhance user conversion.

## Architecture

### 1. PaymentService (`src/services/PaymentService.ts`)
The core service responsible for:
- **Locale Detection:** Determines the user's region based on browser settings (`navigator.language`).
- **Method Routing:** Returns a list of supported `PaymentOption`s specific to the region (e.g., UPI for India, Bizum for Spain).
- **Processing:** Simulates payment processing (stubbed for future Stripe/Razorpay integration).

### 2. Frontend Integration
- **UpgradeModal (`src/components/ui/UpgradeModal.tsx`):**
    - Consumes `PaymentService.getAvailablePaymentMethods()` to render dynamic options.
    - Handles the user selection and initiates the mock transaction.
    - On success, triggers `AuthContext.upgradeToPremium()`.
- **AdminUpgradeModal (`src/components/admin/AdminUpgradeModal.tsx`):**
    - **(New Phase 7)**: Specialized modal for Admin persona selection.
    - Presents distinct tiers: Parent, Teacher, College.
    - Calls `AuthContext.upgradeAdminRole(role)` upon successful payment/selection.

### 3. Data Persistence
- **AuthContext (`src/contexts/AuthContext.tsx`):**
    - Updates local application state (`user.role`, `user.subscriptionStatus`).
    - Writes a record to the **Firestore** `subscriptions` collection.
    - **Schema:**
        ```json
        {
          "userId": "string",
          "tier": "premiumPlayer | parentAdmin | teacherAdmin | collegeAdmin",
          "status": "active",
          "paymentMethod": "upi",
          "amount": 499,
          "currency": "INR",
          "startedAt": "timestamp"
        }
        ```

### 4. Analytics
- **Event:** `PREMIUM_CONVERSION`
- **Payload:** Include `userId`, `tier`, `amount`, and `currency` for revenue tracking in the Analytics Dashboard.

## Supported Regions & Methods

| Region | Locale Key | Methods Supported | Currency |
| :--- | :--- | :--- | :--- |
| **India** | `en-IN`, `hi-IN` | UPI, Bank Transfer | INR |
| **Spain** | `es-ES` | Bizum, Wise, Revolut, PayPal | EUR |
| **Europe** | `fr`, `de`, `it`, etc. | Wise, Revolut, SEPA, PayPal | EUR |
| **UAE** | `ar-AE` | Bank Transfer (IBAN), PayPal | USD (or AED) |
| **Global** | (Default) | PayPal | USD |

## Feature Flags
- `featureFlags.payments`: Controls whether the actual payment processing logic (mock or real) is engaged.
    - `false` (Default): UI may simulate success immediately or hide payment steps (depending on implementation).
    - `true`: Enforces the selection and processing delay.

## Future Roadmap
- Integration with Stripe API for global card payments.
- Server-side validation of payment webhooks.
- Subscription renewal and cancellation flows.
