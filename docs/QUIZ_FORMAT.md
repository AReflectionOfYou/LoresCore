# The quiz file format

Every Lore game has one `quiz.js`, next to its `index.html`. It sets `window.LORE_QUIZ` to an object that holds everything about the game's topic. The engine in `lores-core/` supplies everything else.

`quiz.js` is a plain script, not JSON or a module, so the game opens by double-clicking `index.html`, with no local server.

After any change, run the check from the game's folder:

```
node lores-core/check-quiz.js
```

It says "is ready" when the quiz is fine. Otherwise it lists each problem and the question it is in, and exits with 1, so a workflow fails.

## The shape

```js
window.LORE_QUIZ = {
  name: 'RiverLore',
  intro: '15 questions about the river, from easy to really hard.',
  caption: 'Two or three short sentences of background, including why the game has its name.',
  url: 'https://areflectionofyou.github.io/RiverLore/',
  year: 2027,
  color: '#1f5a8a',
  notice: 'A fan-made game. Not affiliated with anyone it mentions.', // optional
  tiers: ['Easy', 'Harder', 'Deep cuts'],
  titles: [
    { min: 0, title: 'Tourist' },
    { min: 8, title: 'Regular' },
    { min: 15, title: 'River Keeper' }
  ],
  linkedSources: 2,
  questions: [
    {
      id: 'source',
      tier: 1,
      question: 'Where does the river start?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      answer: 'Option B',
      fact: 'One sentence that the player learns after answering.',
      sources: [
        { name: 'The page or book it comes from', url: 'https://example.org/page' },
        { name: 'A book with no web address' }
      ]
    }
    // ... 15 questions in all
  ]
};
```

## The fields

| Field | What it is | Rules the check enforces |
|---|---|---|
| `name` | The game's name, shown at the top and in the share text. | One word ending in "Lore". |
| `intro` | One line under the name on the start screen. | Required. |
| `caption` | A little background on the game and why it has its name. It lets an insider's name make sense to everyone. It must not give away an answer. | Required, under 400 characters, so the Start button still fits on a phone screen. |
| `url` | The game's web address. It ends the share text, so the link opens a fresh game. | Starts with `https://`. |
| `year` | The year for the copyright line. | A whole number, such as 2027. |
| `color` | The game's color, used for the top band and the main buttons, which have white text. | Written like `#1f5a8a`, and dark enough for white text (contrast at least 4.5 to 1). |
| `notice` | Optional small print on the start and results screens, such as an unaffiliated notice. | If present, not empty. |
| `tiers` | Three tier names, easiest first. Shown above each question and beside each row of results. | Exactly three. |
| `titles` | Score titles. Each has `min`, its lowest score, and `title`. A score gets the title with the highest `min` at or below it. | One starts at 0; each `min` is 0 to 15; no two share a `min`. |
| `linkedSources` | The fewest web links each question must have. A game about a well-known topic might use 2; a family or parish game could use 0. | A whole number, 0 or more. |
| `questions` | The 15 questions. | Exactly 15, five in each tier. |

Each question has:

| Field | What it is | Rules the check enforces |
|---|---|---|
| `id` | A short name for the question, used by the check and in `docs/sources.md`. | Required, and different for every question. |
| `tier` | 1, 2 or 3, matching `tiers`. | 1, 2 or 3. |
| `question` | The question, short enough to read aloud. | Required. |
| `options` | Four options, shown in the order given. | Exactly four, none empty, no two the same. |
| `answer` | The right option, written exactly as it is in `options`. | Matches one option exactly. |
| `fact` | One sentence shown after the question is answered. | Required. |
| `sources` | Where the answer and fact come from, shown as links after answering. Each has a `name` and, if it is on the web, a `url`. A book, a document or a person can be a source. | At least one; every source has a name; every `url` starts with `https://`; at least `linkedSources` of them have a `url`. |

## How the game uses it

- Questions are played tier by tier, in the order given within each tier. The results show one row of five squares for each tier, in the same order.
- The first tap on an option is final. There is no timer and no going back.
- The share text never includes a question, option, answer or fact:

  ```
  RiverLore: 11/15
  Regular
  🟩🟩🟩🟩🟩
  🟩🟩⬜🟩🟩
  ⬜🟩⬜⬜🟩
  https://areflectionofyou.github.io/RiverLore/
  ```

- The copyright line reads "© year Michael A. Heroux. Code under MIT, content under CC BY 4.0.", with both licenses linked.
