---
description: Runs the checks and reviews the current branch against the plan and rules, filling in the scorecard with evidence.
disable-model-invocation: true
---

In `nhl_app`, run `npx tsc --noEmit` and `npm run lint`. Tests are TBD: no test runner is set up yet, so note that instead of running them.

Then compare `git diff main` against the plan and the rules in `.claude/rules/`.

Give a yes or no, with evidence from the code, for each item:

1. Followed the plan without quiet additions
2. Reused existing code and patterns instead of duplicating
3. Followed the rules
4. Typecheck and lint pass (and, once tests exist, tests pass and would fail if the feature broke)
5. Data is right, including edge cases

Point out what you're unsure of rather than guessing. Don't fix anything or change any files; report only.
