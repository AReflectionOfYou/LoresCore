# Review: first-version (LoresCore 0.1.0)

**Date:** December 24, 2026
**Spec:** `docs/specs/2026-12-24-lores-core.md`
**Reviewer runs:** two. This is the final report; the first run's findings are summarized at the end.

## Final verdict: merge after small fixes

All the code findings from the first review are fixed, and both test suites pass. The only thing left was the spec's Outcome section, which was added before merge.

### Findings

1. **Moderate**: the spec had no "Outcome" section, and its Done checklist wasn't ticked. *(Fixed before merge.)*

### Minor suggestions

- If an option is left as `null`, the check says it "must be written in quotes, such as 'null'". That's an odd message but harmless.
- After merge, turn on Pages for LoresCore so the example's address and share link work, then run the Release for 0.1.0 (acceptance test 6).

### Checked

- **Commits re-reviewed:** 37f3c7c and b8c9988, against the first commit, 2dba339. Every fix from the first review is there and works:
  - the 60-day pause is explained in the template, UPDATING.md and the README;
  - UPDATING.md says why update pull requests show no Quiz check;
  - `BASE` is now `github.ref_name`;
  - `setSelectionRange` follows `select()`;
  - results rows stack at 23rem or narrower;
  - a repeated source address is flagged and counted once;
  - numeric options get a clear message;
  - README step 8 mentions `approved-images.txt`.
- **Example copy:** `example/lores-core` is identical to `lores-core`.
- **Tests:**
  - `npm test` passed 36 of 36.
  - `node tests/browser/acceptance.mjs` passed 69 of 69, including the 320x568 size in light and dark, played through to the results.
  - The 320-wide results screenshot shows the rows stacking cleanly, with no sideways scrolling.
- **Quiz check:** `node lores-core/check-quiz.js example` says the example is ready.
- **Policy check:** done.
  - `example/icon.svg` is in `.claude/approved-images.txt`.
  - The notice, licenses and license files are unchanged.

### Not checked

- A real iPhone or VoiceOver.
- The workflows running on GitHub, and the release itself.

## First run, summarized

**Verdict:** merge after small fixes. All nine deliverables are present, the tests pass, and the engine covers what the PurpleLore spec needs. Its findings, all since fixed:

- **Moderate:** GitHub pauses scheduled workflows after 60 days without commits, so a quiet game's weekly update stops. Now documented, with how to switch it back on.
- **Moderate:** the spec had no Outcome section.
- **Minor:**
  - the example's address needs Pages turned on;
  - update pull requests don't start the Quiz check workflow (now explained);
  - `BASE` could be empty on a scheduled run;
  - iPhones ignore `select()` in a read-only box;
  - results rows could scroll sideways at 320 pixels;
  - a repeated source address counted twice;
  - a numeric option got a misleading message;
  - README step 8 didn't mention the image allowlist.
