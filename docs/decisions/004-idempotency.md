# Expect duplicate delivery

**Context.** The queue delivers at least once. A duplicate would pay for the same model calls twice.

**Decision.** Before calling the model, check whether the result already exists. If it does, acknowledge and stop.

**Consequences.** One extra storage request per message, which is far cheaper than a repeated run.
