# Traveler Connect: Architecture, Design Ethos & References

This document defines the architectural guidelines, system layouts, references, and design principles (based on Sagar's Project Constitution v1) governing the Traveler Connect platform.

---

## 1. Design Ethos & Constitution

The user interface of Traveler Connect strictly adheres to **Sagar's Project Constitution v1**:

### 1.1 Human First UI
* **Anti-AI Aesthetics**: Avoid purple/cyan glowing outlines, neon elements, and AI blue gradients.
* **Typographic Contrast**: Focus on proper line height ($1.6$), consistent font scaling, and readable text blocks.
* **Decluttering Container boxes**: Limit unnecessary card containers. Rely on white space and simple horizontal divisions to separate content blocks.
* **Functional Iconography**: Emojis are omitted. All UI elements utilize professional vector icons (Lucide React) strictly to communicate actions.

### 1.2 Copywriting Integrity
* **No AI Padding**: Do not use "ChatGPT aesthetics" (such as excessive summaries, em-dashes, or generic promotional text). Write short, direct, and functional descriptions.
* **Actionable Errors**: Avoid cryptic backend stack trace dumps. Display clear user messages with options to try again.

---

## 2. Technical Architecture & Component Layout

The platform uses a monolithic model inside **Next.js (TypeScript)** to prevent synchronization lag between API interfaces.

```
┌────────────────────────────────────────────────────────┐
│                        CLIENT                          │
│  [Next.js App router (pages, layout, post-ride forms)]  │
└───────────────────────────┬────────────────────────────┘
                            │ (HTTPS REST API)
                            ▼
┌────────────────────────────────────────────────────────┐
│                        BACKEND                         │
│  [Next.js Server API Routes (/api/rides, /api/payment)] │
└───────────────────────────┬────────────────────────────┘
                            │ (Secure ORM / pgvector)
                            ▼
┌────────────────────────────────────────────────────────┐
│                        DATABASE                        │
│  [Supabase PostgreSQL + RLS + Supabase Auth Engine]    │
└────────────────────────────────────────────────────────┘
```

### 2.1 Database & Security Schema
Row Level Security (RLS) is applied to keep user contact coordinates secure. Unauthenticated or free users can search destinations, but cannot access coordinates unless they have an active ₹99 subscription:

```sql
-- Allow selecting profile coordinates only if requester owns the row or is premium
create policy "Secure profiles access policy"
on public.profiles for select
using (
    auth.uid() = id 
    or exists (
        select 1 from public.subscriptions
        where subscriptions.user_id = auth.uid()
        and subscriptions.status = 'active'
    )
);
```

---

## 3. Data Flows

### 3.1 Paywall Match Search Flow
```mermaid
graph TD
    Client[Client Browser] -->|GET /api/rides?userId=x&destination=y| Route[Next.js API Route]
    Route -->|Query Matches| DB[(PostgreSQL)]
    DB -->|Return matches| Route
    Route -->|Check Premium Status| SubTable{Subscription Active?}
    SubTable -->|Yes| Payload[Return all matches with clear contact information]
    SubTable -->|No| Payload2[Return top 5 matches and hide/obfuscate contact information]
    Payload --> Client
    Payload2 --> Client
```

### 3.2 Webhook Allocation Flow
```mermaid
graph TD
    Razorpay[Razorpay Gateway] -->|POST Webhook Success| Route[Next.js API /api/payment/webhook]
    Route -->|Verify Signature HMAC-SHA256| Secure{Valid Header Signature?}
    Secure -->|Yes| DB[(Update subscriptions Table to active)]
    Secure -->|No| Reject[400 Bad Request / Log Telemetry]
```

---

## 4. References & AI Engineering Literature

This project is built around production engineering frameworks recommended by industry leaders:

### 4.1 Context Engineering & Prompts
* **Anthropic Guidelines**: Keep prompt architectures deterministic. Use dynamic context maps (history, profiles, database coordinates) instead of writing complex prompt structures.
* **Andrej Karpathy Lectures**: Manage token limits and compute constraints. Perform few-shot prompting to guarantee JSON validation output on structured endpoints.

### 4.2 Production Evaluation & Operations
* **Chip Huyen (ML/LLM Systems)**: Design evaluation systems using golden test datasets rather than deploying prompts based on temporary tests.
* **Hamel Husain (Sys-Eval)**: Ensure structured metrics track regression errors when changing prompts or models.
