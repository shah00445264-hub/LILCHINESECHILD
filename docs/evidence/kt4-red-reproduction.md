# KT4-01 — retrospective red reproduction

Application source is the exact pre-fix revision `8f004266304bc9e5408d1cf027e5859f973b3dcf`. The regression test is copied unchanged from `540cfe68e19d9b557ce2feb027f9d3e22bf6fc7a`. Only the test, focused CI workflow, and this note are added on this reproduction branch. The branch is intentionally kept separate from production.

Expected: submitting an empty symptom form stays on the form and displays a validation warning. The pre-fix version navigates to the success screen, so the regression test should fail at `not.toBeVisible()` for the success heading.

This is a new, reproducible run on the historical code, not a claim that the CI run occurred before the fix was committed. It requires no Supabase credentials.
