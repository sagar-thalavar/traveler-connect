# AI Product Engineer Curriculum

This curriculum outlines the comprehensive learning path to master AI application engineering, product engineering, SaaS monetization, and operational security.

---

## Phase 1: LLM Fundamentals & Context Engineering

### Level 1: Under the Hood of LLMs
Understand how models process information and generate text.
- [ ] **Tokens & Tokenization**: How text is broken into numerical pieces. Understanding byte-pair encoding (BPE) and token limits.
- [ ] **Embeddings & Vector Spaces**: Representing words and semantic meanings as high-dimensional coordinates.
- [ ] **Transformers & Attention**: Self-attention mechanisms, query-key-value calculations, and how the model tracks context.
- [ ] **Pretraining vs. Tuning**: The difference between pretraining, Supervised Fine-Tuning (SFT), Instruction Tuning, and RLHF (Reinforcement Learning from Human Feedback).
- [ ] **Inference Controls**: Adjusting Temperature, Sampling strategies, Top-P, and Top-K to control deterministic vs. creative output.

### Level 2: Context & Prompt Engineering
Designing dynamic contexts and precise instruction sets for reliable execution.
- [ ] **Context Window Management**: Tracking token limits, context budgets, and position-bias in long prompts.
- [ ] **Prompt Composition**: Structuring inputs into Task Description $\rightarrow$ Context $\rightarrow$ Constraints $\rightarrow$ Dynamic Data $\rightarrow$ Expected Format.
- [ ] **Few-shot Prompting**: Providing structured examples to guide consistency in model output.
- [ ] **Structured Outputs**: Forcing JSON or schema compliance (JSON schema validation, type safety).
- [ ] **Decomposition**: Breaking down complex workflows into isolated, single-step operations.

---

## Phase 2: RAG, Tooling & Agent Architecture

### Level 3: RAG (Retrieval-Augmented Generation)
Grounding model outputs in factual, domain-specific data.
- [ ] **Ingestion & Chunking**: Strategies for splitting PDFs, CSVs, and markdown files (overlap size, character vs. semantic split).
- [ ] **Vector Storage**: Working with vector stores, similarity searches (Cosine similarity, L2 distance), and metadata filtering.
- [ ] **Hybrid Search**: Combining traditional keyword search (BM25) with semantic vector search.
- [ ] **Reranking**: Using secondary algorithms (like Cross-Encoders) to evaluate and sort top-relevant documents.
- [ ] **Citation & Grounding**: Restricting prompt contexts to source documents to eliminate hallucinations.

### Level 4: Tool Calling & Agency
Connecting models to external APIs, databases, and calculation engines.
- [ ] **Function Calling**: Defining clean JSON schemas for function descriptions that the model can invoke.
- [ ] **Server Verification**: Validating tool inputs on the server before execution (never trust LLM outputs blindly).
- [ ] **Error Handling & Retries**: Managing tool failures, timeouts, and rate limits gracefully.
- [ ] **Agent Loops**: The ReAct framework (Reason $\rightarrow$ Act $\rightarrow$ Observe).
- [ ] **State & Memory Management**: Persisting conversation history and execution state across agent turns.

---

## Phase 3: SaaS Architecture, Monetization & Limits

### Level 5: Monolithic SaaS Architecture (Next.js & Supabase)
Building a reliable, single-codebase SaaS application.
- [ ] **Unifying Frontend & Backend**: Using Next.js (TypeScript) for page routing and secure API routes.
- [ ] **Authentication**: Setting up email/password and social logins (Google) securely using Supabase Auth.
- [ ] **Database Design**: Crafting schemas for:
  - Users and Profiles
  - Subscriptions and Payments
  - AI Usage Logs (tokens, latency, costs)
- [ ] **Authorization & Row Level Security (RLS)**: Enforcing data isolation so users can only access their own records.

### Level 6: Payments & Billing (Razorpay / Stripe)
Wiring payment gateways and enforcing active premium entitlements.
- [ ] **Subscription Lifecycles**: Modeling subscription states explicitly: `trialing`, `active`, `past_due`, `paused`, `cancelled`, and `expired`.
- [ ] **Asynchronous Webhooks**: Implementing robust webhook endpoints to listen to payment successes, failures, and cancellations.
- [ ] **Secure Entitlement Checks**: Enforcing database-level checks for pro-tier access before granting entitlements (never relying on browser-side state variables).
- [ ] **Graceful Cancellation**: Retaining premium access until the end of the paid billing period.

### Level 7: Usage Metering & Quotas
Designing system limits around usage cost economics.
- [ ] **Rate Limiting**: Enforcing request rate limits (e.g., 20 requests per minute) to protect APIs.
- [ ] **Quota Checks**: Verifying a user's monthly budget/allowance before making calls to paid LLM providers.
- [ ] **Token Auditing**: Log and measure input/output tokens and latency for every API call.
- [ ] **SaaS Economics**: Calculating Contribution Margin per user:
  $$\text{Contribution Margin} = \text{Revenue} - \text{Payment Fee} - \text{LLM API Cost} - \text{Server Cost}$$

---

## Phase 4: Observability, Evals & Security

### Level 8: LLM Security
Protecting against vulnerabilities in generative AI applications.
- [ ] **Prompt Injection**: Mitigating system override instructions in user-submitted text.
- [ ] **Indirect Prompt Injection**: Sanitizing data loaded from external web pages, documents, or emails before sending to the model.
- [ ] **Data Leaks**: Ensuring API keys, system instructions, or database structures are never exposed.
- [ ] **Safe Tool Permissions**: Isolating tool permissions and execution scopes based on current session authorization.

### Level 9: Observability & Evaluation
Moving from "vibe coding" to systematic, test-driven AI improvement.
- [ ] **Structured Logging**: Logging request metadata, model parameters, and response structures.
- [ ] **Golden Datasets**: Maintaining a curated suite of 50-100 real-world test inputs with expected output criteria.
- [ ] **LLM-as-a-Judge**: Writing evaluation prompts to test output quality, accuracy, and brand voice automatically.
- [ ] **Regression Testing**: Evaluating changes in system prompts or models against the entire dataset before shipping.
