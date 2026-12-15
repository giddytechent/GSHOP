Choose the marketplace payment model first. Decide whether a checkout can include one seller or multiple sellers, who collects the charge, who bears fees/refunds/disputes, and whether the platform takes a commission. That determines the Stripe charge/transfer flow and which Accounts v2 configurations and capabilities to request.
Replace account creation with Accounts v2. Use the Stripe Node SDK’s supported Accounts v2 API, set up only the configurations needed for the chosen payment model, and derive the account’s country and prefilled identity data from validated seller records. Keep account creation idempotent and persist the Stripe account ID before issuing an onboarding link.
Secure and complete seller onboarding. Protect the connection endpoint and derive the seller from authenticated context rather than trusting a client-supplied ID. Configure environment-based return/refresh URLs, implement a refresh route that issues a new single-use link, and show the seller a clear pending/complete/error state. Stripe’s account-link API remains a possible hosted-onboarding option; confirm its compatibility with the selected v2 setup when implementing it.
Track account readiness server-side. Add a Stripe webhook endpoint with signature verification and update seller account status from Stripe events. Don’t treat the browser’s return to your site as proof that onboarding or payment capabilities are complete.
Build the missing commerce/payment backend. Add product, cart/order, and payment records and APIs. Calculate amounts on the server, associate each payment with its order and seller, and implement the charge/transfer flow selected in step 1.
Handle payment lifecycle and recovery. Process webhook updates for successful or failed payments, refunds, and disputes; make payment creation idempotent; and give users and sellers meaningful pending, success, and failure states.
Migrate and test existing sellers. Preserve existing connected-account IDs and define a migration path rather than silently creating replacement accounts. Test onboarding completion, expired links, retries, payment outcomes, webhook verification, and staging/test-mode behavior before rollout.


but it creates accounts through the v1 API and doesn’t implement checkout, orders, or webhooks. The plan below sequences the work from architecture decisions through rollout. No files have been changed.

1. Decide the marketplace payment model
Before writing payment code, settle these product and operational decisions:

Can one checkout include products from multiple sellers, or must it be limited to one seller?
Does the platform collect the charge and transfer seller proceeds, or does the seller collect directly?
Who pays Stripe fees and handles refunds, disputes, and negative balances?
Does the platform take a commission, and how is it calculated?
These choices determine the Accounts v2 configurations and capabilities to request, as well as how checkout and transfers work. Record the decision as a short architecture note before implementation.

2. Establish Stripe configuration and API approach
Confirm the installed Stripe Node SDK supports the required Accounts v2 endpoints and types. Upgrade it if needed, then select and consistently pin a supported Stripe API version.
Define server-side environment variables for the Stripe secret key, webhook secret, and application URLs. Keep secrets out of client code and source control.
Confirm the chosen v2 account onboarding method works with the selected SDK/API version, including how to create and refresh onboarding links.
Acceptance criteria: the backend initializes Stripe from validated configuration and can create a test-mode v2 account using the selected payment model.

3. Replace the existing seller account-link flow
The current flow is in authController.ts, uses v1 account creation, accepts a client-supplied sellerId, hardcodes the account country, and uses localhost onboarding URLs. Seller data currently stores only stripeId in schema.prisma.

Create Accounts v2 accounts with only the configurations and capabilities required by the chosen model.
Use validated seller data for prefilled details and country; do not hardcode GB.
Make account creation retry-safe so repeated requests reuse the existing connected account instead of creating duplicates.
Persist the account ID and onboarding state on the seller.
Protect connection and refresh endpoints. Derive the seller from authenticated context rather than trusting a request-body ID. Ensure the signup flow establishes the required seller session before calling these endpoints.
Replace hardcoded URLs and the /sucess typo with configured application URLs.
Implement a refresh flow for expired or already-used onboarding links.
Acceptance criteria: a seller can start onboarding, return to the app, and safely resume onboarding without duplicate connected accounts.

4. Add account status and webhook handling
Add a dedicated webhook endpoint in the auth/API service and ensure the gateway forwards the raw request body unchanged for Stripe signature verification.
Verify signatures with the configured webhook secret. Handle relevant account and capability changes idempotently.
Store status such as onboarding started, requirements due, and payment/payout capabilities enabled. Confirm the exact Stripe event types during implementation.
Build a backend status endpoint so the seller UI can display authoritative account readiness.
Acceptance criteria: a browser redirect alone never marks a seller as onboarded; account readiness changes only after verified Stripe data is processed.

5. Design and implement order and payment data
The current Prisma schema has sellers and shops, but no order/payment models. Define those models and APIs according to the agreed checkout model:

Persist products and authoritative prices before enabling checkout.
Create orders from server-validated product, quantity, and seller data; never trust client-submitted totals.
Store payment identifiers, amounts, currency, seller/platform allocation, and lifecycle status with the order.
Use idempotency keys to prevent duplicate payments when clients retry.
Keep payment creation and order updates consistent if a Stripe call or database operation fails.
Acceptance criteria: each order has a traceable payment record, and the server—not the browser—determines the amount and destination.

6. Implement checkout and payment lifecycle
Add a server-side checkout endpoint using the charge and transfer approach chosen in step 1.
Add the user storefront checkout experience and clear pending, success, and failure states.
Handle payment success and failure through verified webhooks, not only the redirect back from Stripe.
Define and implement refund, dispute, and failed-transfer behavior, including the user and seller-facing status.
Acceptance criteria: the order/payment state remains correct across successful payments, failures, retries, and asynchronous Stripe events.

7. Update seller and customer interfaces
In the seller signup flow at signup/page.tsx, display onboarding progress and errors, and let sellers resume onboarding.
Add a seller dashboard account-status view rather than treating a return from Stripe as completion.
Add checkout and order confirmation/status surfaces to the user UI. These are currently absent; the existing cart references do not constitute a payment flow.
8. Test and roll out incrementally
Add tests for account creation idempotency, seller authorization, link refresh, webhook signature verification, payment idempotency, and order/payment state transitions.
Test in Stripe test mode with webhook forwarding; cover onboarding retries, expired links, failed payments, refunds, and disputes.
Preserve existing stripeId values during schema changes. Define how existing v1-connected accounts are handled before any migration or re-creation.
Deploy behind a controlled rollout, monitor webhook failures and payment reconciliation, then enable production payments once test-mode acceptance criteria pass.
Suggested delivery order: payment-model decision → configuration/SDK support → seller onboarding and account status → order/payment schema → checkout → webhooks and recovery → UI completion → staged rollout.