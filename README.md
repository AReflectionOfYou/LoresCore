# LoresCore

The shared engine for the Lore games: short trivia games about the places, teams and people we know by heart. Each game is 15 multiple-choice questions in three tiers, from easy to really hard. It is played once, in a few minutes, by one person or by a group with someone reading aloud. After each answer the player sees the right answer, a one-sentence fact and its sources. At the end there is a score, a score title and a share text that gives away no answers:

```
RiverLore: 11/15
Regular
🟩🟩🟩🟩🟩
🟩🟩⬜🟩🟩
⬜🟩⬜⬜🟩
https://areflectionofyou.github.io/RiverLore/
```

The engine knows nothing about any topic. A Lore game is a `quiz.js` of 15 good, sourced questions, plus a name, a color and an icon. Finished games are listed on the [Lores page](https://areflectionofyou.github.io/lores/) of A Reflection of You.

It is plain HTML, CSS and JavaScript: no build step, frameworks, accounts, analytics or server. A game opens by double-clicking its `index.html`.

## See it working

Double-click `example/index.html` in Finder. The example is ThistleLore, 15 made-up questions about Thistle Hollow, an invented town. It is also online at <https://areflectionofyou.github.io/LoresCore/example/>.

## What's here

| Path | What it is |
|---|---|
| `lores-core/` | The engine. Each game keeps a copy of this folder. |
| `lores-core/lores.js`, `lores.css` | The screens: start, questions, results. |
| `lores-core/check-quiz.js` | The quiz check: `node lores-core/check-quiz.js`, run from a game's folder. |
| `lores-core/VERSION` | Which release this copy is. |
| `example/` | A complete example game, with its own copy of `lores-core/`. |
| `docs/QUIZ_FORMAT.md` | Every field in `quiz.js`, and what the check requires. |
| `docs/UPDATING.md` | Releasing a new version, and how games get it. |
| `docs/FUTURE_GAMES.md` | Ideas for more Lore games. |
| `templates/` | The two workflows each game copies: its weekly update and its quiz check. |
| `tests/` | The tests. |

## Making a new Lore game

You can do all of this yourself, or ask Claude Code to do any step.

1. **Copy the example.** In Finder, copy the `example` folder from LoresCore into `~/GitHub/AReflectionOfYou`, and rename the copy to the game's name, such as `RiverLore`. Check that `lores-core/VERSION` in the copy matches the newest release on the [releases page](https://github.com/AReflectionOfYou/LoresCore/releases). If it doesn't, ask Claude to put the released version in.
2. **Choose a name.** One word ending in "Lore". See [the naming rule](#the-naming-rule) below.
3. **Write the caption.** Two or three short sentences: a little background on the game, and why it has its name. It must not give away an answer.
4. **Choose a color,** for the top band and the main buttons. It needs to be dark enough for white text; the check tells you if it isn't.
5. **Write the questions** in `quiz.js`: 15 of them, five per tier, four options each, short enough to read aloud. Give each one a one-sentence fact and its sources. Change the name, intro, caption, address, year, color, tiers and score titles at the top. Delete the example's notice, or write your own, such as "A fan-made game. Not affiliated with or endorsed by …". `docs/QUIZ_FORMAT.md` explains every field.
6. **Check the sources.** Open every source link and confirm the page supports both the answer and the fact. Write down the date and what you found in `docs/sources.md`. If a link is dead or doesn't support the answer, find a better source of the same quality.
7. **Run the check.** In Terminal, in the game's folder: `node lores-core/check-quiz.js`. It says "is ready", or lists each problem and the question it is in.
8. **Make an icon.** Replace `icon.svg` with the game's own simple icon. No team or company logos, marks or uniform designs, and no pictures of real people. Once you approve it, list it in the game's `.claude/approved-images.txt` (one line: `icon.svg`), as the image policy asks.
9. **Play it.** Double-click `index.html` and play it through, on a phone too if you can.
10. **Add the repo files.** Copy `LICENSE` and `LICENSE-CONTENT` from LoresCore into the game folder. Make a `.github/workflows` folder and copy both files from LoresCore's `templates/` into it. Write a short `README.md` that says what the game is and that code is under MIT and content under CC BY 4.0.
11. **Publish it** (steps below).
12. **List it on the Lores page.** In the `AReflectionOfYou.github.io` repo, add one entry to `lores/games.js` and put the game's icon in `icons/`. Commit and publish that change too.

### Publishing a game with GitHub Desktop and github.com

1. In GitHub Desktop, choose **File > Add Local Repository** and pick the game's folder. It says the folder isn't a repository yet; click the link to **create a repository** there.
2. Type a summary such as "First version of RiverLore" and click **Commit to main**.
3. Click **Publish repository**. Choose the **AReflectionOfYou** organization, untick **Keep this code private**, and click **Publish repository**.
4. On github.com, open the new repo, then **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick **main** and **/ (root)**, and click **Save**. After a minute or two the game is at `https://areflectionofyou.github.io/RiverLore/`.
5. Still in **Settings**, open **Actions > General**. Under **Workflow permissions**, tick **Allow GitHub Actions to create and approve pull requests** and click **Save**. This one-time setting lets the weekly update open its pull request.

From then on, when LoresCore has a new release, the game gets a pull request called "Update LoresCore to …" within a week. Nothing changes until you merge it. One catch: GitHub pauses the weekly check in a repo with no commits for 60 days, and emails you first. Switch it back on with **Actions > Update LoresCore > Enable workflow**, or click **Run workflow** there after each LoresCore release. See `docs/UPDATING.md`.

### The naming rule

- **One word ending in "Lore",** such as SapLore or SnowLore.
- **No team or company name** in the game's name, its web address or its icon, so it never looks like an official product. Plain text in the game can say what it is about.
- **Pick a name particular to the topic.** Other people may make their own Lore games. "DiamondLore" was rejected for a Twins game because it could be any baseball team.
- **An insider name is fine,** because the caption explains it.

## Releasing a new version

See `docs/UPDATING.md`. In short:

1. Change the engine on a branch, set the new version in `lores-core/VERSION`, `package.json` and `lores.js`, add a section to `CHANGELOG.md`, and run `node tools/vendor-example.js`.
2. Merge the pull request when its tests pass.
3. On github.com, run **Actions > Release > Run workflow** with the version number. It runs the tests, then tags the version and attaches `lores-core.zip`.

## Testing

- `npm test` runs the tests for scoring, titles, the share text, the quiz check and the repo's own rules. They need only Node, and they run on every pull request.
- `node tests/browser/acceptance.mjs [folder]` plays the example from disk in headless Chromium at phone sizes, in light and dark, with the keyboard, and checks every screen. It needs patchright or Playwright on the machine, so it isn't run on GitHub. Give it a folder to save screenshots.

The core must hold no topic content: a test fails if `lores-core/` names a game or a topic.

## License

Code is under the [MIT License](LICENSE). Documents, questions and images are under [CC BY 4.0](LICENSE-CONTENT). Every game shows: "© year Michael A. Heroux. Code under MIT, content under CC BY 4.0."
