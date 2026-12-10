---
paths:
  - "src/lib/payments/**"
  - "src/app/api/webhooks/**"
---

# Changing payment or storage code
- These paths move money or touch customer data, and a merge ships them to production.
- Rehearse the real flow on staging first.
- Test keys and published test cards only. Never handle a live key.
- Signature verification is the webhook's security boundary. A change that weakens it needs a plan.
- Bindings are per environment: add a new one to both.
- Schema changes need a plan and a decision record.
