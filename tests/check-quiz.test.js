'use strict';
// The quiz check: it passes the example and names the question and the problem when something is wrong.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { checkQuiz, loadQuiz, contrastWithWhite } = require('../lores-core/check-quiz.js');

const root = path.join(__dirname, '..');
const examplePath = path.join(root, 'example', 'quiz.js');
const fresh = () => loadQuiz(examplePath); // a new copy each time, safe to change

function problemsAfter(change) {
  const quiz = fresh();
  change(quiz);
  return checkQuiz(quiz);
}

function assertProblem(change, pattern) {
  const problems = problemsAfter(change);
  assert.ok(problems.some((p) => pattern.test(p)), 'expected a problem matching ' + pattern + ', got:\n' + problems.join('\n'));
}

test('the example quiz passes', () => {
  assert.deepEqual(checkQuiz(fresh()), []);
});

test('a missing quiz is reported', () => {
  assert.match(checkQuiz(undefined)[0], /window\.LORE_QUIZ/);
});

test('a missing caption fails', () => {
  assertProblem((q) => { delete q.caption; }, /no caption/);
});

test('a caption too long for a phone screen fails', () => {
  assertProblem((q) => { q.caption = 'x'.repeat(401); }, /caption is 401 characters/);
});

test('the name must be one word ending in Lore', () => {
  assertProblem((q) => { q.name = 'Thistle Trivia'; }, /one word ending in "Lore"/);
  assert.deepEqual(problemsAfter((q) => { q.name = 'RiverLore'; }), []);
});

test('the url, year and tiers are required', () => {
  assertProblem((q) => { q.url = 'http://example.org/'; }, /url/);
  assertProblem((q) => { delete q.year; }, /year/);
  assertProblem((q) => { q.tiers = ['Easy', 'Hard']; }, /three tier names/);
});

test('a color too light for white text fails', () => {
  assertProblem((q) => { q.color = '#f5d000'; }, /too light/);
  assertProblem((q) => { q.color = 'purple'; }, /written like #/);
  assert.ok(contrastWithWhite('#000000') > 20);
  assert.ok(contrastWithWhite('#fff') < 1.01);
});

test('15 questions are required', () => {
  assertProblem((q) => { q.questions.pop(); }, /has 14 questions; it needs 15/);
});

test('five questions per tier are required', () => {
  assertProblem((q) => { q.questions[0].tier = 2; }, /Tier 1 \(Newcomer\) has 4 questions/);
  assertProblem((q) => { q.questions[0].tier = 4; }, /Question 1 \(knob\): its tier must be 1, 2 or 3/);
});

test('deleting one option fails and names the question', () => {
  assertProblem((q) => { q.questions[6].options.pop(); }, /^Question 7 \(mill\): it has 3 options; every question needs 4\.$/);
});

test('two options that are the same fail', () => {
  assertProblem((q) => { q.questions[2].options[3] = 'lake pellin '; }, /Question 3 \(lake\): two options are the same/);
});

test('the answer must be one of the options', () => {
  assertProblem((q) => { q.questions[4].answer = 'Four'; }, /Question 5 \(stoplight\): its answer "Four" is not one of its options/);
  assertProblem((q) => { delete q.questions[4].answer; }, /Question 5 \(stoplight\): it has no answer/);
});

test('every question needs a fact and a source', () => {
  assertProblem((q) => { q.questions[9].fact = ' '; }, /Question 10 \(pie\): it has no fact/);
  assertProblem((q) => { q.questions[9].sources = []; }, /Question 10 \(pie\): it has no sources/);
  assertProblem((q) => { q.questions[9].sources = [{ url: 'https://example.org/' }]; }, /source 1 has no name/);
});

test('every question needs the required number of https links', () => {
  assertProblem((q) => { q.questions[0].sources = [{ name: 'A book' }]; }, /Question 1 \(knob\): it has 0 https links; this quiz needs 1/);
  assertProblem((q) => { q.questions[0].sources[0].url = 'http://example.org/'; }, /must start with https/);
  assertProblem((q) => { q.linkedSources = 2; }, /this quiz needs 2/);
});

test('two sources with the same web address count once', () => {
  assertProblem((q) => {
    q.linkedSources = 2;
    q.questions[0].sources = [{ name: 'Page', url: 'https://example.org/a' }, { name: 'Same page', url: 'https://example.org/a' }];
  }, /Question 1 \(knob\): source 2 has the same web address as source 1/);
});

test('an option written as a number is explained', () => {
  assertProblem((q) => { q.questions[4].options[2] = 2; }, /Question 5 \(stoplight\): option 3 must be written in quotes/);
});

test('a source without a web address is fine when no links are required', () => {
  assert.deepEqual(problemsAfter((q) => {
    q.linkedSources = 0;
    q.questions.forEach((x) => { x.sources = [{ name: 'Grandma, at Thanksgiving 2026' }]; });
  }), []);
});

test('score titles must cover 0 to 15', () => {
  assertProblem((q) => { q.titles.shift(); }, /No score title starts at 0/);
  assertProblem((q) => { q.titles.push({ min: 16, title: 'Too many' }); }, /from 0 to 15/);
  assertProblem((q) => { q.titles.push({ min: 8, title: 'Again' }); }, /both start at 8/);
  assertProblem((q) => { q.titles[1].title = ''; }, /Score title 2 has no title text/);
});

test('ids must be different', () => {
  assertProblem((q) => { q.questions[1].id = 'knob'; }, /Question 2 \(knob\): its id is the same as question 1/);
});

test('the command passes the example and fails a broken copy, naming the question', () => {
  const ok = spawnSync(process.execPath, [path.join(root, 'lores-core', 'check-quiz.js')], { cwd: path.join(root, 'example'), encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is ready/);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lore-check-'));
  try {
    const text = fs.readFileSync(examplePath, 'utf8').replace("options: ['Wheat', 'Oats', 'Corn', 'Rye']", "options: ['Wheat', 'Oats', 'Rye']");
    fs.writeFileSync(path.join(dir, 'quiz.js'), text);
    const bad = spawnSync(process.execPath, [path.join(root, 'lores-core', 'check-quiz.js')], { cwd: dir, encoding: 'utf8' });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /Question 7 \(mill\): it has 3 options/);

    fs.writeFileSync(path.join(dir, 'quiz.js'), 'window.LORE_QUIZ = { name: ');
    const broken = spawnSync(process.execPath, [path.join(root, 'lores-core', 'check-quiz.js')], { cwd: dir, encoding: 'utf8' });
    assert.equal(broken.status, 1);
    assert.match(broken.stderr, /mistake that stops it from running/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the command explains when there is no quiz.js', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lore-empty-'));
  try {
    const r = spawnSync(process.execPath, [path.join(root, 'lores-core', 'check-quiz.js')], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Run this from the game/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
