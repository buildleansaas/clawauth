# Lessons

- What went wrong: N/A for initial spike.
- Root cause: N/A.
- Correct pattern: Keep money-moving operations behind explicit scoped approval and provider-side billing; never put raw card data or broad provider secrets in agent prompts.
- Prevention rule: Any connector action labeled money, identity, destructive, or reputation must require a short-lived human approval capability by default.
