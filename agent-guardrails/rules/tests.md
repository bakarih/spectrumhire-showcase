---
paths:
  - "__tests__/**"
---

# Writing tests
- Watch the test fail for the right reason before writing the code.
- Assert what a caller can observe, not internal branches.
- The one escape from the coverage gate is an ignore comment with a written reason, for unreachable code only.
- After `jest.resetModules()`, mocks are new instances. Fetch the mock from the freshly required module.
