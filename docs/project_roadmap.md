# Traveler Connect: Project Roadmap & Task List

This roadmap defines the tasks, feature developments, security hardening, marketing campaigns, and business launch objectives required to take Traveler Connect from prototype to production.

---

## 1. UI/UX & Interface Design (Simplicity & Mobile-First)
- [ ] **Simplify Listing Layout**: Replace standard card borders with whitespace and subtle borders to group information, prioritizing typographic spacing over bounding boxes.
- [ ] **Responsive Visual Audits**: Perform layout tests on small screens (iPhone SE, 12 Pro) to ensure forms and detail modals display without overflow.
- [ ] **Interactive Onboarding**: Build a clean 3-step onboarding indicator explaining (1) Post Trip, (2) Match & Pay, (3) Connect Off-Platform.
- [ ] **Accessibility (A11y)**: Add semantic landmark elements, check color contrast ratios, and add labels to input fields to comply with standard accessibility practices.
- [ ] **Failure UI States**: Implement error, retry, and loading animations for form submissions and matching queries.

## 2. Technical, Security & Authentication
- [ ] **Supabase Auth Integration**: Replace mock session toggles with Google Sign-In and Magic Link authentications.
- [ ] **Supabase PostgreSQL Schema Setup**: Deploy the table definitions (`profiles`, `rides`, `subscriptions`, `verifications`) onto a live Supabase database.
- [ ] **Row Level Security (RLS) Policies**: Define database policies to block non-premium users from querying phone numbers or home addresses of other travelers.
- [ ] **Client State Cache Optimization**: Integrate SWR or React Query to cache match listings and prevent redundant backend API fetches.
- [ ] **Form Input Sanitization**: Clean text inputs to prevent XSS injections and restrict upload fields from taking excessive data payload sizes.

## 3. Real Razorpay Integration (Production Billing)
- [ ] **Production Key Config**: Move from mock triggers to the Razorpay Node SDK, referencing public and secret keys from `.env.local`.
- [ ] **Cryptographic Webhook Verification**: Build a Next.js API route verifying Razorpay signature hashes (HMAC-SHA256) on payment events.
- [ ] **Failed Payment Recovery Flow**: Implement subscription states showing a "Payment Failed - Please Retry" alert if a transaction falls through.
- [ ] **Invoice Generation**: Generate and mail simple receipts upon successful ₹99 payments.

## 4. Legal, Compliance & Liability Standards
- [ ] **Terms of Service (ToS)**: Detail the matching scope, outline acceptable conduct guidelines, and explicitly state that the platform has zero liability for offline occurrences.
- [ ] **Privacy Policy**: Explain data processing details (retention of contact coordinates, addresses, and third-party processors).
- [ ] **Disclaimer Popups**: Enforce a mandatory double-confirm modal before a user views a companion's address or shares their own info.

## 5. Marketing, SEO & SaaS Launch Mechanics
- [ ] **Landing Page SEO Optimization**: Setup semantic page titles, meta descriptions, open-graph tags, and static sitemaps targeting keywords like "budget pool ride companion", "travel partner finder".
- [ ] **Product Funnel Analytics**: Integrate PostHog to track the funnel conversion:
  $$\text{Funnel Conversion} = \text{Landing Page Visit} \rightarrow \text{Signup} \rightarrow \text{Search} \rightarrow \text{Payment Click} \rightarrow \text{₹99 Success}$$
- [ ] **Economics Auditing Dashboard**: Set up a custom monitor showing token costs vs. payment margins:
  $$\text{Operating Margin} = \text{Revenue} - \text{Razorpay Gateway Fees} - \text{Database Hosting Fees}$$

## 6. Outreach, Demos & LinkedIn Pitching
- [ ] **Cold Email Pitch Scripts**: Draft outreach copy to target travel community leaders on Telegram and WhatsApp.
- [ ] **LinkedIn Pitch Script**: Design a text deck highlighting the ₹99 simple SaaS business model (solving a real problem with clean design, low overhead, and no VC capital).
- [ ] **Video Pitch & Demo**: Prepare a 2-minute screen recording demonstrating the core flow: (1) Free match list, (2) ₹99 Razorpay lock screen, (3) Access details, (4) P2P verification.
- [ ] **Product Hunt Launch Assets**: Design screenshots, copy blurbs, and schedule a launch date.

## 7. Production Operations & CI/CD Pipelines
- [ ] **ESLint & TypeScript PR Validation**: Build a GitHub Actions workflow to run code audits, TS compiler validations (`next info`), and linting before merging any branches.
- [ ] **Vercel Preview Deployments**: Enable automatic preview site deployments on Git pull requests to verify features on remote server staging environments.
- [ ] **Supabase DB Automated Backups**: Configure automatic daily/weekly snapshot backups of PostgreSQL to avoid data loss.

## 8. Observability, Telemetry & Logging
- [ ] **Sentry Integration**: Configure real-time telemetry pipelines to catch client exceptions and runtime errors on backend serverless execution threads.
- [ ] **Structured Pino Server Logging**: Replace standard `console.log` statements inside Next.js routes with structured, JSON-formatted `pino` records to make error audits in Vercel logs highly parseable.

## 9. Performance & Security Enhancements
- [ ] **Upstash Redis API Rate Limiting**: Wire a rate limiter to critical endpoints (like posting and payment webhooks) to prevent spamming and bots.
- [ ] **Database Connection Pooling**: Configure PgBouncer / Supabase connection pooling to avoid database connection exhaustion during concurrent match surges.
- [ ] **Idempotent Webhook Processing**: Maintain a `processed_transactions` table to ensure payment gateways never double-trigger subscription allocations on duplicate network retries.
