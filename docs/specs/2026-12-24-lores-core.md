# Work Package: LoresCore, the shared engine for the Lore trivia games

**Owner:** Michael A. Heroux
**Date:** December 24, 2026
**Target:** `AReflectionOfYou/LoresCore` at `~/GitHub/AReflectionOfYou/LoresCore` (new repo, public)

## Goal

Build the shared engine for a series of short trivia games whose names end in "Lore". The engine runs the whole game and knows nothing about any topic. A new Lore game should be mostly a file of 15 good, sourced questions, plus a name, a color and an icon.

## Background

The first game is PurpleLore, for Minnesota Vikings fans. It has its own spec, `docs/specs/2026-12-24-purple-lore.md` in `AReflectionOfYou/PurpleLore`, and is built on this engine as soon as version 0.1.0 is released. If people like it, seven more are already named: HankyLore, SagLore, StickLore, SapLore, SnowLore, HotdishLore and SaintLore. Deliverable 9 records what each is about.

The model is `Collegeville/FablesCore`, the shared framework for Mike's Fables puzzle games. Read its `README.md` and `docs/UPDATING.md` first. The parts to follow are how it reaches the games: each game keeps its own copy of the core folder, a `VERSION` file says which release it is, and a weekly workflow opens a pull request when there is a newer one. The Fables games themselves are different: they are daily puzzles with streaks and history. Lore games are played once, in a few minutes, by one person or by a group with someone reading aloud.

## Decisions already made

- **Plan for a shared core from the start.** Building PurpleLore alone and pulling an engine out later was set aside, because more games are expected.
- **The name is `LoresCore`,** with the "s", matching `FablesCore`. The folder inside it is `lores-core`.
- **Each game is its own repo with its own copy of `lores-core/`,** as with the Fables games. A game never changes until Mike merges its update.
- **The core holds no topic content.** No question, team, color or title from any one game goes in it.
- **Every Lore game has the same shape:** 15 multiple-choice questions, four options each, in three tiers of five from easy to really hard; one play, no daily puzzle; a score title; and a share text that gives away no answers.
- **Every game has a caption:** a little background on the game and why it has its name. This lets a name be an insider's wink, such as SagLore, without leaving everyone else puzzled.
- **Every question carries a source,** shown after it is answered.
- **Finished Lore games are listed on a Lores page,** reached from one Lores panel on the A Reflection of You home page. They are not listed one by one on the home page, which would clutter it, and they don't go through U Lab. The PurpleLore spec covers building the panel and the page.
- **Very simple, nothing fancy.** Plain HTML, CSS and JavaScript. No build step, frameworks, CDNs, accounts, analytics or server.
- Standing policies in CLAUDE.md apply.

## Deliverables

1. **The engine,** in `lores-core/`: `lores.js`, `lores.css`, `check-quiz.js` and `VERSION`, starting at 0.1.0. Given a quiz, it runs these screens:
   - **Start:** the game's name, its intro line, its caption, a Start button that is visible without scrolling on a phone, the game's notice if it has one, and the copyright line.
   - **Question:** one at a time, with the tier name, "Question 4 of 15", the question in large type and four large buttons in the order given. The first tap is final. No timer, no going back.
   - **After each answer:** "Correct" or "Not quite", the right answer marked, the one-sentence fact, the sources (links open in a new tab), and **Next**.
   - **Results:** score out of 15, the score title, three rows of five squares, **Copy results**, **Share** (only where the browser supports it), **Play again**, the notice and the copyright line.
   - It works on phones first, with a keyboard and with a screen reader, in light and dark. Right and wrong are never shown by color alone.
2. **The quiz file format,** documented in `docs/QUIZ_FORMAT.md`. Each game has one `quiz.js` that sets `window.LORE_QUIZ`, so a game opens by double-clicking `index.html`, with no local server. It holds:
   - `caption`: two or three short sentences of background, including why the game has its name. It must not give away an answer.
   - `name`, `intro`, `url`, `year` (for the copyright line), `color` and an optional `notice`.
   - `tiers`: three tier names, easiest first.
   - `titles`: score titles, each with its lowest score, covering 0 to 15.
   - `linkedSources`: the fewest web links each question must have (PurpleLore uses 2; a family or parish game could use 0).
   - `questions`: 15 entries, each with `id`, `tier`, `question`, four `options`, `answer`, `fact` and `sources`. A source needs a name; its web address is optional, so a book, a document or a person can be a source.
3. **The share text,** built by the engine in exactly this shape:

   ```
   <name>: 11/15
   <score title>
   🟩🟩🟩🟩🟩
   🟩🟩⬜🟩🟩
   ⬜🟩⬜⬜🟩
   <url>
   ```

   If the clipboard is blocked, show the text selected so it can be copied by hand.
4. **A quiz check,** `node lores-core/check-quiz.js`, run from a game's folder with nothing to install beyond Node. It names the question and the problem in plain words. It fails unless there is a caption, 15 questions, five per tier, four different options each, one valid answer, a fact, at least one source, the required number of `https` links, and score titles covering 0 to 15.
5. **An example game** in `example/`, with 15 made-up questions about an invented town, so the engine can be tried and tested without a real topic. The start screen says the town is invented.
6. **Tests** for the scoring, titles, share text and quiz check, run by a workflow on every pull request.
7. **Releases and updates,** following FablesCore: a Release workflow that runs the tests, then tags the version and attaches `lores-core.zip`; `CHANGELOG.md`; and `templates/update-lores-core.yml`, which each game copies to get its weekly update pull request. Update pull requests need no stored token.
8. **README.md,** with a "Making a new Lore game" section Mike could follow himself: copy the example, write the questions, check the sources, choose a name and color, write the caption, publish, and add one entry to the Lores page (`lores/games.js` in `AReflectionOfYou/AReflectionOfYou.github.io`). Include the naming rule: one word ending in "Lore", and no team or company name in the game's name, address or icon. Pick a name particular to the topic, since other people may make their own Lore games: "DiamondLore" was rejected for the Twins because it could be any baseball team. An insider name is fine, because the caption explains it. Also add `LICENSE`, `LICENSE-CONTENT`, and publishing steps for GitHub Desktop and github.com, including the one-time setting that lets a game's workflow open pull requests.
9. **A list of future games,** in `docs/FUTURE_GAMES.md`, so the ideas aren't lost. It is a list of ideas, not a plan to build them. Start it with the table below, and with this note above it: "Nothing here has been checked. Every question still needs a source before it goes in a game."

   | Game | About | Where the name comes from | Ideas so far |
   |---|---|---|---|
   | HankyLore | The Minnesota Twins | The hankies fans waved in the Metrodome | Avoid "Homer Hanky" in the name; it may be a trademark |
   | SagLore | Saint John's University in Collegeville, Minnesota | Lake Sagatagan, on the campus | Don't use "Johnnie" or "SJU" in the name |
   | StickLore | The Minnesota State Fair | Food on a stick | |
   | SapLore | Maple syrup | The sap it starts as | Mike makes syrup at home |
   | SnowLore | Snow, ice and what Minnesotans know about winter | | Where Fahrenheit and Celsius meet; driving on lakes; the bridges over gaps in the ice on large lakes |
   | HotdishLore | Minnesota church-basement food | The dish itself | |
   | SaintLore | The saints | | |
   | CarolLore | Christmas carols | | **Consider in October 2027,** in time for that Christmas |

## Acceptance tests

1. Double-click `example/index.html` in Finder. The example game opens and plays through to a score. (Deliverables 1, 2, 5)
2. Change the example's name, caption, color and one question in `quiz.js`, and refresh. All four change, with no other file touched. (Deliverable 2)
3. Copy the results and paste them into a note. The shape matches the one above and no answer is given away. (Deliverable 3)
4. Ask Claude Code to delete one option from an example question and run the check. It fails and names the question. (Deliverable 4)
5. Search `lores-core/` for "Vikings", "PurpleLore" and "HankyLore". Nothing is found. (Deliverable 1)
6. On github.com, open the LoresCore releases page. Version 0.1.0 is there with `lores-core.zip` attached. (Deliverable 7)
7. Open `docs/FUTURE_GAMES.md`. All eight games are there, and CarolLore says October 2027. (Deliverable 9)

## Out of scope

- The PurpleLore questions and site, which have their own spec.
- Any code shared with FablesCore. The two organizations stay separate; follow the pattern, don't copy the daily-puzzle code.
- Multiplayer, leaderboards, saved scores, daily questions, a quiz editor, or playing quizzes from other people's sites.
- Building any of the future games, or writing questions for them.
- A machine-readable registry of games, a family-wide check, or starting updates in every game at once. FablesCore has these because it has many games. Add them when Lore does.
- The Lores page and home page panel, which the PurpleLore spec covers.

## Assumptions and open questions

- **Assumption:** every Lore game keeps the 15-question, three-tier shape. Mike chose it for the first game; carrying it across the series is Claude's choice.
- **Assumption:** one repo per game, as with Fables, instead of one site with many quizzes.
- **Assumption:** allowing sources without a web address is Claude's addition, for later games about a family, parish or local group, where the facts may not be published.
- **Ask Mike before deciding:** anything that would make the core know about a particular topic.

## Done checklist

- [x] All acceptance tests pass (say which were run and how).
- [x] README updated for anything a user or maintainer needs to know.
- [x] Nothing committed that breaks a standing policy.
- [x] Any git steps for Mike given as GitHub Desktop actions.
- [x] Outcome section added at the bottom of this spec.
- [x] Reviewer run on the branch; anything serious fixed and the reviewer run once more; its final report saved in `docs/reviews/` and its verdict given to Mike.
- [x] Version 0.1.0 released, so PurpleLore can be built on it.

## Outcome

**December 24, 2026.** All nine deliverables are built and merged.

- **Engine:** `lores-core/lores.js` is a plain script, not a module, so games open from Finder by double-click. Questions are played tier by tier, and the results show one row per tier. After an answer, right and wrong are marked with ✓ and ✗ and the words "Right answer" and "Your answer", not color alone. Focus moves to each new question and to the verdict, so a screen reader announces them.
- **Quiz format:** `tier` is 1, 2 or 3, and `answer` is the option's text, written exactly. `docs/QUIZ_FORMAT.md` documents every field.
- **Quiz check:** it checks everything deliverable 4 lists. It also checks:
  - the name is one word ending in "Lore";
  - the caption is under 400 characters, so Start stays on a phone screen;
  - the color is dark enough for white button text;
  - each web address starts with `https://` and isn't repeated.
- **Example:** ThistleLore, about Thistle Hollow, an invented town. It is online at <https://areflectionofyou.github.io/LoresCore/example/>.
- **Templates:** besides the update workflow, `templates/check-quiz.yml` gives each game its quiz check on every pull request, which PurpleLore needs.
- **Additions not in the spec:** `docs/UPDATING.md` and `tools/vendor-example.js`.
- **Image:** Mike approved `example/icon.svg` on December 24, 2026.

**Acceptance tests:**

1. Run in headless Chromium from the `file://` address, which is what a double-click opens. Not yet tried by double-clicking in Finder.
2. Run in the browser check, on an edited copy of `quiz.js`.
3. Run in the browser check: the copied text matches the shape exactly, and a unit test confirms it holds no question, option, answer or fact.
4. Run in `tests/check-quiz.test.js`: deleting an option from the example's mill question fails with "Question 7 (mill): it has 3 options; every question needs 4."
5. Run in `tests/repo.test.js`, which also rejects "ThistleLore" and "Thistle Hollow" in `lores-core/`.
6. Run on GitHub after merge: the Release workflow passed its tests and published v0.1.0 with `lores-core.zip` attached, at <https://github.com/AReflectionOfYou/LoresCore/releases/tag/v0.1.0>.
7. Run in `tests/repo.test.js`.

`npm test` passes 36 tests, locally and on GitHub. `node tests/browser/acceptance.mjs` passes 69 checks: phones from 320 to 390 wide, light and dark, keyboard, copy, share and the blocked-clipboard fallback.

**Reviewer:** run twice. The first verdict was "merge after small fixes", and those fixes were made:

- documented that GitHub pauses a quiet game's weekly check after 60 days;
- the iPhone copy fallback;
- results on 320-pixel-wide screens;
- repeated source links;
- clearer messages.

The final report is in `docs/reviews/2026-12-24-first-version.md`.

**Not done or left open:**

- Testing on a real iPhone, VoiceOver and Finder.
- Starting updates in every game at release time, which needs a stored token. It was left out per the spec.
