# Traveler Connect

A full-stack, mobile-responsive web application designed to connect solo and group travelers for rides.

## Core Features

1. **Travel Requirement Posting**: Users can post a travel requirement including destination location, travel date, budget, and travel mode (Solo vs. Group).
2. **Contact & Social Verification**: Contact information (Phone, Instagram, LinkedIn, and Home Address) is collected and displayed to matched travelers.
3. **Matchmaker Only**: The platform is strictly a connection portal. It provides direct links to off-platform communication (WhatsApp, Instagram, etc.) and contains explicit disclaimers stating the platform holds no liability.
4. **Monetization (₹99 Unlock)**: The free tier displays the top 5 closest requirements. Paying a one-time fee of ₹99 unlocks the complete lists for all locations.
5. **Traveler Verification**: Once connected, travelers can confirm they are traveling together, creating verified pairings.

## Technology Stack

- **Frontend & Backend Monolith**: Next.js (TypeScript)
- **Styling**: Vanilla CSS (strictly aligned with the project design constitution)
- **Database & Auth**: Supabase (PostgreSQL & Supabase Auth)
- **Payment Gateway**: Razorpay

## Repository Structure

```text
traveler-connect/
├── docs/
│   ├── conversations/      # Step-by-step developer conversations and history
│   └── learning_curriculum.md # Comprehensive AI Product Engineer curriculum
└── README.md
```
