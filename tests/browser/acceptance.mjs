// Browser checks for the example game, opened from disk the way a double-click opens it.
//
//   node tests/browser/acceptance.mjs [folder-for-screenshots]
//
// Not run in CI: it needs patchright or playwright with Chromium on this machine. The CI tests
// (npm test) cover the scoring, titles, share text and quiz check.

import { readFileSync, existsSync, readdirSync, mkdtempSync, cpSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOTS = process.argv[2] || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

function loadChromium() {
  const roots = [process.cwd() + '/'];
  try { roots.unshift(JSON.parse(readFileSync(join(homedir(), '.codegpt', 'runtime.json'), 'utf8')).modulesRoot); } catch { /* none */ }
  for (const r of roots) for (const n of ['patchright', 'playwright']) { try { return createRequire(r)(n).chromium; } catch { /* next */ } }
  throw new Error('Install playwright (npm i -D playwright) to run these checks.');
}
function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const cache = join(homedir(), 'Library', 'Caches', 'ms-playwright');
  if (existsSync(cache)) {
    for (const d of readdirSync(cache).filter((x) => /^chromium-\d+$/.test(x)).sort().reverse()) {
      const p = join(cache, d, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
      if (existsSync(p)) return p;
    }
  }
  return undefined;
}

// A copy of the example with a small stub that records copies and shares in the page's data
// attributes, chosen by the address: #clip=block makes the clipboard refuse, #share=yes adds Share.
const STUB = `
(function () {
  var h = location.hash, root = document.documentElement, copied = [], shared = [];
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: function (t) {
    if (h.indexOf('clip=block') >= 0) return Promise.reject(new Error('blocked'));
    copied.push(t); root.dataset.copied = JSON.stringify(copied); return Promise.resolve();
  } } });
  try { delete Navigator.prototype.share; } catch (e) {}
  if (h.indexOf('share=yes') >= 0) navigator.share = function (d) { shared.push(d.text); root.dataset.shared = JSON.stringify(shared); return Promise.resolve(); };
})();`;

function makeCopy(changeQuiz) {
  const dir = mkdtempSync(join(tmpdir(), 'lore-browser-'));
  cpSync(join(ROOT, 'example'), dir, { recursive: true });
  writeFileSync(join(dir, 'stub.js'), STUB);
  const html = readFileSync(join(dir, 'index.html'), 'utf8').replace('<script src="quiz.js">', '<script src="stub.js"></script>\n  <script src="quiz.js">');
  writeFileSync(join(dir, 'index.html'), html);
  if (changeQuiz) writeFileSync(join(dir, 'quiz.js'), changeQuiz(readFileSync(join(dir, 'quiz.js'), 'utf8')));
  return dir;
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || detail === undefined ? '' : '  ' + JSON.stringify(detail)));
}

const quiz = (() => { const w = {}; new Function('window', readFileSync(join(ROOT, 'example', 'quiz.js'), 'utf8'))(w); return w.LORE_QUIZ; })();
const PLAN = [true, true, true, true, true, true, true, false, true, true, false, true, false, false, true]; // 11 of 15

const browser = await loadChromium().launch({ headless: true, executablePath: chromePath() });
const errors = [];
async function newPage(viewport, scheme = 'light') {
  const ctx = await browser.newContext({ viewport, colorScheme: scheme, hasTouch: viewport.width < 500, isMobile: viewport.width < 500 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return page;
}
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, name + '.png'), fullPage: true }); };

async function answer(page, right) {
  const q = (await page.textContent('h1')).trim();
  const item = quiz.questions.find((x) => x.question === q);
  const pick = right ? item.answer : item.options.find((o) => o !== item.answer);
  await page.locator('.lore-option').nth(item.options.indexOf(pick)).click();
  return { item, pick };
}

const copies = [];
try {
  // 1. The real example folder, opened from disk, plays through to a score.
  {
    const page = await newPage({ width: 375, height: 667 });
    await page.goto(pathToFileURL(join(ROOT, 'example', 'index.html')).href);
    check('opens from disk with the game name as the title', (await page.title()) === 'ThistleLore');
    check('start screen says the town is invented', /invented town/.test(await page.textContent('.lore-notice')));
    await page.click('text=Start');
    for (const right of PLAN) { await answer(page, right); await page.click('.lore-feedback .lore-primary'); }
    check('plays through to a score of 11 out of 15', (await page.textContent('h1')).trim() === '11 out of 15');
    await page.context().close();
  }

  // 2. Every screen, at phone sizes, in light and dark.
  for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844]]) {
    for (const scheme of ['light', 'dark']) {
      const dir = makeCopy(); copies.push(dir);
      const page = await newPage({ width: w, height: h }, scheme);
      await page.goto(pathToFileURL(join(dir, 'index.html')).href);
      const tag = `${w}x${h} ${scheme}`;
      const start = await page.locator('.lore-primary').boundingBox();
      check(`${tag}: Start button visible without scrolling`, start && start.y + start.height <= h, start);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      check(`${tag}: no sideways scrolling`, wide);
      if (w === 375) await shot(page, `start-${scheme}`);
      await page.click('text=Start');
      if (w === 375) await shot(page, `question-${scheme}`);
      await answer(page, false);
      if (w === 375) await shot(page, `answered-wrong-${scheme}`);
      check(`${tag}: no sideways scrolling after an answer`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      await page.click('.lore-feedback .lore-primary');
      for (let i = 1; i < 15; i++) { await answer(page, i % 3 === 0); await page.click('.lore-feedback .lore-primary'); }
      check(`${tag}: no sideways scrolling on the results`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      if (w === 320) await shot(page, `results-320-${scheme}`);
      await page.context().close();
    }
  }

  // 3. A full game with the stubbed clipboard: the screens, the marks, the first tap is final.
  {
    const dir = makeCopy(); copies.push(dir);
    const page = await newPage({ width: 375, height: 667 });
    await page.goto(pathToFileURL(join(dir, 'index.html')).href);
    const start = await page.textContent('main');
    check('start screen has name, intro, caption, notice and copyright',
      [quiz.name, quiz.intro, quiz.caption, quiz.notice, '\u00A9 2026 Michael A. Heroux. Code under MIT, content under CC BY 4.0.'].every((t) => start.includes(t)));
    check('copyright links to MIT and CC BY 4.0', await page.evaluate(() =>
      !!document.querySelector('.lore-copyright a[href="https://opensource.org/license/mit"]') &&
      !!document.querySelector('.lore-copyright a[href="https://creativecommons.org/licenses/by/4.0/"]')));
    check('Share is hidden where the browser has no share', (await page.locator('text=Share').count()) === 0);

    // Keyboard: Tab to Start and press Enter.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    check('Start works from the keyboard', (await page.textContent('.lore-progress')).includes('Question 1 of 15'));
    check('focus moves to the question', await page.evaluate(() => document.activeElement && document.activeElement.id === 'lore-q'));

    for (let i = 0; i < 15; i++) {
      const progress = (await page.textContent('.lore-progress')).replace(/\s+/g, ' ').trim();
      const tier = quiz.tiers[Math.floor(i / 5)];
      if (!progress.startsWith(tier) || !progress.endsWith(`Question ${i + 1} of 15`)) check(`progress line for question ${i + 1}`, false, progress);
      const right = PLAN[i];
      let picked;
      if (i === 0) {
        // Keyboard: Tab to the second option and press Enter (the first option is wrong for question 1).
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        picked = { item: quiz.questions[0], pick: quiz.questions[0].options[1] };
        check('an option can be chosen from the keyboard', picked.pick === quiz.questions[0].answer && (await page.locator('.lore-verdict').count()) === 1);
      } else {
        picked = await answer(page, right);
      }
      const verdict = (await page.textContent('.lore-verdict')).trim();
      if (i === 7) {
        check('a wrong answer says "Not quite" with a mark, not color alone', verdict === '\u2717 Not quite', verdict);
        check('a wrong answer names the right one', (await page.textContent('.lore-answer')).includes(picked.item.answer));
        check('the right answer is marked in words', (await page.textContent('.lore-option.lore-right')).includes('\u2713 Right answer'));
        check('the chosen wrong answer is marked in words', (await page.textContent('.lore-option.lore-wrong')).includes('\u2717 Your answer'));
        check('focus moves to the verdict', await page.evaluate(() => document.activeElement && document.activeElement.id === 'lore-verdict'));
        // The first tap is final: tapping the right answer now changes nothing.
        await page.locator('.lore-option').nth(picked.item.options.indexOf(picked.item.answer)).click({ force: true });
        check('the first tap is final', (await page.locator('.lore-verdict').count()) === 1 && (await page.textContent('.lore-verdict')).includes('Not quite'));
      }
      if (i === 1) {
        check('a right answer says "Correct" with a mark', verdict === '\u2713 Correct', verdict);
        check('the fact is shown', (await page.textContent('.lore-fact')).trim() === picked.item.fact);
        const links = await page.evaluate(() => [...document.querySelectorAll('.lore-sources a')].map((a) => [a.href, a.target, a.rel]));
        check('source links open in a new tab', links.length >= 1 && links.every(([, t, r]) => t === '_blank' && r.includes('noopener')), links);
      }
      if (i === 13) {
        const items = await page.evaluate(() => [...document.querySelectorAll('.lore-sources li')].map((li) => ({ text: li.textContent, link: !!li.querySelector('a') })));
        check('a source without a web address is shown as plain text', items.some((x) => !x.link && x.text.includes('diary')), items);
      }
      const nextLabel = (await page.textContent('.lore-feedback .lore-primary')).trim();
      if (i === 14) check('the last Next says "See my score"', nextLabel === 'See my score', nextLabel);
      else if (nextLabel !== 'Next') check(`Next on question ${i + 1}`, false, nextLabel);
      await page.click('.lore-feedback .lore-primary');
    }
    check('results show 11 out of 15', (await page.textContent('h1')).trim() === '11 out of 15');
    check('results show the score title', (await page.textContent('.lore-title')).trim() === 'Regular at the Diner');
    const rows = await page.evaluate(() => [...document.querySelectorAll('.lore-squares')].map((r) => r.getAttribute('aria-label')));
    check('three rows, each read out by tier', JSON.stringify(rows) === JSON.stringify(['Newcomer: 5 of 5 right', 'Neighbor: 4 of 5 right', 'Old-timer: 2 of 5 right']), rows);
    const marks = await page.evaluate(() => [...document.querySelectorAll('.lore-square')].map((s) => s.textContent === '\u2713'));
    check('the squares match the answers, with a check mark on each right one', JSON.stringify(marks) === JSON.stringify(PLAN));
    check('results show the notice and copyright', (await page.textContent('main')).includes(quiz.notice) && (await page.locator('.lore-copyright').count()) === 1);
    await shot(page, 'results-light');
    await page.click('text=Copy results');
    await page.waitForSelector('.lore-status p');
    const copied = JSON.parse(await page.evaluate(() => document.documentElement.dataset.copied || '[]'));
    const expected = ['ThistleLore: 11/15', 'Regular at the Diner', '\u{1F7E9}'.repeat(5),
      '\u{1F7E9}\u{1F7E9}\u2B1C\u{1F7E9}\u{1F7E9}', '\u2B1C\u{1F7E9}\u2B1C\u2B1C\u{1F7E9}', quiz.url].join('\n');
    check('Copy results copies the share text in the agreed shape', copied[0] === expected, copied);
    check('Copy results says it copied', (await page.textContent('.lore-status')).includes('Copied'));
    await page.click('text=Play again');
    check('Play again starts at question 1', (await page.textContent('.lore-progress')).includes('Question 1 of 15'));
    await page.context().close();
  }

  // 4. A blocked clipboard shows the text, selected, and Share appears where supported.
  {
    const dir = makeCopy(); copies.push(dir);
    const page = await newPage({ width: 375, height: 667 }, 'dark');
    await page.goto(pathToFileURL(join(dir, 'index.html')).href + '#clip=block&share=yes');
    await page.click('text=Start');
    for (let i = 0; i < 15; i++) { await answer(page, i % 2 === 0); await page.click('.lore-feedback .lore-primary'); }
    check('Share appears where the browser supports it', (await page.locator('text=Share').count()) === 1);
    await page.click('text=Share');
    const shared = JSON.parse(await page.evaluate(() => document.documentElement.dataset.shared || '[]'));
    check('Share sends the share text', shared.length === 1 && shared[0].startsWith('ThistleLore: 8/15\nRegular at the Diner\n'), shared);
    await page.click('text=Copy results');
    await page.waitForSelector('.lore-share-text');
    const sel = await page.evaluate(() => {
      const t = document.querySelector('.lore-share-text');
      return { focused: document.activeElement === t, all: t.selectionStart === 0 && t.selectionEnd === t.value.length, value: t.value };
    });
    check('a blocked clipboard shows the text, selected', sel.focused && sel.all && sel.value.startsWith('ThistleLore: 8/15'), sel);
    await shot(page, 'results-blocked-dark');
    await page.context().close();
  }

  // 5. Acceptance test 2: change the name, caption, color and one question in quiz.js only.
  {
    const dir = makeCopy((text) => text
      .replace("name: 'ThistleLore'", "name: 'PebbleLore'")
      .replace("caption: 'Thistle Hollow is an invented small town", "caption: 'A changed caption about an invented small town")
      .replace("color: '#2f6b4f'", "color: '#7a2e2e'")
      .replace('What do people in Thistle Hollow call the hill north of town?', 'What is the hill north of town called?'));
    copies.push(dir);
    const page = await newPage({ width: 375, height: 667 });
    await page.goto(pathToFileURL(join(dir, 'index.html')).href);
    check('a changed name shows', (await page.textContent('h1')).trim() === 'PebbleLore' && (await page.title()) === 'PebbleLore');
    check('a changed caption shows', (await page.textContent('.lore-caption')).startsWith('A changed caption'));
    const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.lore-primary')).backgroundColor);
    check('a changed color shows', bg === 'rgb(122, 46, 46)', bg);
    await page.click('text=Start');
    check('a changed question shows', (await page.textContent('h1')).trim() === 'What is the hill north of town called?');
    await page.context().close();
  }

  check('no page errors or console errors', errors.length === 0, errors);

  // 6. A missing quiz.js says what to do.
  {
    const dir = makeCopy(); copies.push(dir);
    rmSync(join(dir, 'quiz.js'));
    const page = await newPage({ width: 375, height: 667 });
    await page.goto(pathToFileURL(join(dir, 'index.html')).href);
    check('a missing quiz.js shows a plain message', (await page.textContent('h1')).includes('didn\u2019t load'));
    await page.context().close();
  }
} finally {
  await browser.close();
  for (const d of copies) rmSync(d, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
