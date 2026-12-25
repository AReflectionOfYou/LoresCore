# Changelog

Each release of LoresCore has a section here, newest first. The Release workflow uses the section as the release notes, and each game's update pull request shows them. If a game will need its own changes to take a release, the entry starts with **Breaking** and says what to do.

## 0.1.0

The first version.

- The engine, `lores-core/lores.js` and `lores-core/lores.css`: a start screen with the caption, 15 questions in three tiers with the right answer, a fact and sources after each, and a results screen with the score, the score title, three rows of squares, **Copy results**, **Share** and **Play again**.
- The quiz format, described in `docs/QUIZ_FORMAT.md`: one `quiz.js` per game that sets `window.LORE_QUIZ`, so a game opens by double-clicking `index.html`.
- The quiz check, `node lores-core/check-quiz.js`, which names each problem and the question it is in.
- An example game about an invented town, in `example/`.
- Templates for a game's weekly update pull request and its quiz check on pull requests.
