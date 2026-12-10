# Alert a person when a job is lost

**Context.** A failed status stops the browser polling but tells no operator. An audit found the original webhook alert had never been configured, so it had never fired.

**Decision.** Send an email on terminal failure. A failed alert is logged and never throws.

**Consequences.** Delivery is only as fast as email, which fits the current scale. The lesson: test the channel, not only the code that calls it.
