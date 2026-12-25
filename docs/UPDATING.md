# Releasing LoresCore, and how games get the update

Each Lore game keeps its own copy of the `lores-core` folder, and `lores-core/VERSION` says which release it is. A game never changes until you merge a pull request in that game's repo.

## Releasing a new version of the core

1. Make the change on a branch. In the same change:
   - set the new number in `lores-core/VERSION`, in `package.json` and in `VERSION` at the top of `lores-core/lores.js`;
   - add a `## 0.2.0` section at the top of `CHANGELOG.md`. If a game will need its own changes, start the entry with **Breaking** and say what to do;
   - copy the core into the example with `node tools/vendor-example.js` (or ask Claude to).
   The tests fail if any of these disagree.
2. In GitHub Desktop, commit, push, and open a pull request. The **Tests** check runs on it. Merge when it is green.
3. On github.com, open the LoresCore repo, then **Actions > Release > Run workflow**. Type the version without the v (for example `0.2.0`) and click **Run workflow**.
4. The workflow runs every test first. If any test fails, nothing is tagged. If they pass, it creates the tag `v0.2.0` and a release with `lores-core.zip` attached and the changelog section as its notes.

## How a game hears about it

Every game has an **Update LoresCore** workflow, copied from `templates/update-lores-core.yml`. Each Monday it checks for a newer release. If there is one, it replaces the game's `lores-core` folder with the new one, runs the quiz check on the game's `quiz.js`, and opens a pull request titled "Update LoresCore to 0.2.0" with the changelog and the check's result in the description.

To check right away instead of waiting for Monday: open the game repo on github.com, then **Actions > Update LoresCore > Run workflow**.

**A quiet game's weekly check pauses after 60 days.** GitHub turns off scheduled workflows in a public repo that has had no commits for 60 days, and emails a warning first. A finished Lore game rarely changes, so expect this. To switch it back on: open the game repo on github.com, then **Actions > Update LoresCore > Enable workflow**. Or, after each LoresCore release, click **Run workflow** in each game; that always works.

The update pull request won't show the **Quiz check** running, because GitHub doesn't start workflows for pull requests opened by a workflow. The update workflow runs the check itself and puts the result in the pull request's description.

To take the update: open the pull request and read the notes. In GitHub Desktop, switch to the pull request's branch, then **Repository > Show in Finder**, and double-click `index.html` to play the game through. Then click **Merge pull request** on github.com.

## One-time setup in each game repo

1. Copy `templates/update-lores-core.yml` to `.github/workflows/update-lores-core.yml` in the game, and `templates/check-quiz.yml` to `.github/workflows/check-quiz.yml`.
2. On github.com, open the game repo's **Settings > Actions > General**. Under **Workflow permissions**, tick **Allow GitHub Actions to create and approve pull requests** and click **Save**.

## Why no secret is needed

The weekly check needs no stored token. LoresCore is public, so any repo can read its releases, and the pull request is opened with the game repo's own built-in token, which can only reach that repo. Nothing in LoresCore can write to any game.

The cost is a wait of up to a week, or one click on **Run workflow**. FablesCore also starts the check in every game when it releases. That needs a stored token and a list of games, so LoresCore leaves it out until there are enough Lore games to need it.
