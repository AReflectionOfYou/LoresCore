#!/usr/bin/env node
/*
 * LoresCore quiz check. Run it from a game's folder:
 *
 *   node lores-core/check-quiz.js
 *
 * It reads quiz.js (or the file or folder you name) and lists every problem in plain words.
 * It exits with 0 when the quiz is ready and 1 when it is not. It needs only Node.
 *
 * Code under MIT, see LICENSE.
 */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var QUESTIONS = 15;
var TIERS = 3;
var PER_TIER = 5;
var OPTIONS = 4;
var MAX_CAPTION = 400;

function isText(v) {
  return typeof v === 'string' && v.trim() !== '';
}

// Contrast of a #rgb or #rrggbb color against white text, or null if it isn't one.
function contrastWithWhite(color) {
  var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color || '');
  if (!m) return null;
  var hex = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  var channel = function (i) {
    var c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  var lum = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return 1.05 / (lum + 0.05);
}

function checkQuiz(quiz) {
  var problems = [];
  var add = function (p) { problems.push(p); };

  if (!quiz || typeof quiz !== 'object') {
    return ['quiz.js doesn\u2019t set window.LORE_QUIZ. Start it with: window.LORE_QUIZ = { ... };'];
  }

  // The game itself
  if (!isText(quiz.name)) add('The quiz has no name.');
  else if (!/^[A-Z][A-Za-z]*Lore$/.test(quiz.name)) add('The name "' + quiz.name + '" should be one word ending in "Lore", such as RiverLore.');
  if (!isText(quiz.intro)) add('The quiz has no intro line.');
  if (!isText(quiz.caption)) add('The quiz has no caption. Add two or three short sentences of background, including why the game has its name.');
  else if (quiz.caption.length > MAX_CAPTION) add('The caption is ' + quiz.caption.length + ' characters; keep it under ' + MAX_CAPTION + ' so the Start button fits on a phone screen.');
  if (!isText(quiz.url) || !/^https:\/\//.test(quiz.url)) add('The quiz needs a url, the game\u2019s web address starting with https://.');
  if (!Number.isInteger(quiz.year) || quiz.year < 2000) add('The quiz needs a year for the copyright line, such as 2027.');
  var contrast = contrastWithWhite(quiz.color);
  if (contrast === null) add('The color should be written like #3d3d8f.');
  else if (contrast < 4.5) add('The color ' + quiz.color + ' is too light for white text on the buttons. Pick a darker one.');
  if (quiz.notice !== undefined && !isText(quiz.notice)) add('The notice is empty. Remove it, or write the notice.');

  // Tiers
  var tiers = quiz.tiers;
  if (!Array.isArray(tiers) || tiers.length !== TIERS || !tiers.every(isText)) {
    add('The quiz needs tiers: three tier names, easiest first.');
  }

  // Links
  var linked = quiz.linkedSources;
  if (!Number.isInteger(linked) || linked < 0) {
    add('The quiz needs linkedSources: how many web links each question must have, such as 2, or 0.');
    linked = 0;
  }

  // Score titles
  var titles = quiz.titles;
  if (!Array.isArray(titles) || titles.length === 0) {
    add('The quiz needs titles: score titles, each with its lowest score, covering 0 to 15.');
  } else {
    var seen = {};
    titles.forEach(function (t, k) {
      var label = 'Score title ' + (k + 1);
      if (!t || !isText(t.title)) add(label + ' has no title text.');
      if (!t || !Number.isInteger(t.min) || t.min < 0 || t.min > QUESTIONS) {
        add(label + ' needs a lowest score (min) from 0 to ' + QUESTIONS + '.');
      } else if (seen[t.min]) {
        add('Two score titles both start at ' + t.min + '.');
      } else {
        seen[t.min] = true;
      }
    });
    if (!seen[0]) add('No score title starts at 0, so a score of 0 has no title.');
  }

  // Questions
  var questions = quiz.questions;
  if (!Array.isArray(questions)) {
    add('The quiz has no questions list.');
    return problems;
  }
  if (questions.length !== QUESTIONS) add('The quiz has ' + questions.length + ' questions; it needs ' + QUESTIONS + '.');

  var perTier = [0, 0, 0];
  var ids = {};
  questions.forEach(function (q, k) {
    var label = 'Question ' + (k + 1) + (q && isText(q.id) ? ' (' + q.id + ')' : '');
    var say = function (p) { add(label + ': ' + p); };
    if (!q || typeof q !== 'object') { say('it isn\u2019t written as { ... }.'); return; }

    if (!isText(q.id)) say('it has no id.');
    else if (ids[q.id]) say('its id is the same as question ' + ids[q.id] + '\u2019s.');
    else ids[q.id] = k + 1;

    if ([1, 2, 3].indexOf(q.tier) === -1) say('its tier must be 1, 2 or 3.');
    else perTier[q.tier - 1] += 1;

    if (!isText(q.question)) say('it has no question text.');

    var options = Array.isArray(q.options) ? q.options : [];
    if (options.length !== OPTIONS) say('it has ' + options.length + ' option' + (options.length === 1 ? '' : 's') + '; every question needs ' + OPTIONS + '.');
    options.forEach(function (o, i) {
      if (typeof o !== 'string') say('option ' + (i + 1) + ' must be written in quotes, as text, such as \'' + o + '\'.');
      else if (!isText(o)) say('option ' + (i + 1) + ' is empty.');
    });
    var trimmed = options.map(function (o) { return String(o).trim().toLowerCase(); });
    trimmed.forEach(function (o, i) {
      if (trimmed.indexOf(o) !== i) say('two options are the same: "' + options[i] + '".');
    });

    var matches = options.filter(function (o) { return o === q.answer; }).length;
    if (!isText(q.answer)) say('it has no answer.');
    else if (matches === 0) say('its answer "' + q.answer + '" is not one of its options. It must match one option exactly.');

    if (!isText(q.fact)) say('it has no fact.');

    var sources = Array.isArray(q.sources) ? q.sources : [];
    if (sources.length === 0) say('it has no sources. Every question needs at least one.');
    var urls = {};
    sources.forEach(function (s, i) {
      if (!s || !isText(s.name)) say('source ' + (i + 1) + ' has no name.');
      if (s && s.url !== undefined) {
        if (!isText(s.url) || !/^https:\/\/[^\s]+$/.test(s.url)) say('source ' + (i + 1) + '\u2019s web address must start with https://.');
        else if (urls[s.url]) say('source ' + (i + 1) + ' has the same web address as source ' + urls[s.url] + '.');
        else urls[s.url] = i + 1;
      }
    });
    var links = Object.keys(urls).length;
    if (links < linked) say('it has ' + links + ' https link' + (links === 1 ? '' : 's') + '; this quiz needs ' + linked + ' (linkedSources).');
  });

  perTier.forEach(function (n, t) {
    if (n !== PER_TIER) add('Tier ' + (t + 1) + (Array.isArray(tiers) && isText(tiers[t]) ? ' (' + tiers[t] + ')' : '') + ' has ' + n + ' question' + (n === 1 ? '' : 's') + '; each tier needs ' + PER_TIER + '.');
  });

  return problems;
}

// Run quiz.js the way a browser would, and return what it put in window.LORE_QUIZ.
function loadQuiz(file) {
  var sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.window.LORE_QUIZ;
}

function main(argv) {
  var target = argv[0] || '.';
  var file = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target, 'quiz.js') : target;
  if (!fs.existsSync(file)) {
    console.error('There is no ' + file + ' here. Run this from the game\u2019s folder, the one with quiz.js in it.');
    return 1;
  }
  var quiz;
  try {
    quiz = loadQuiz(file);
  } catch (err) {
    console.error(file + ' has a mistake that stops it from running:\n  ' + err.message);
    return 1;
  }
  var problems = checkQuiz(quiz);
  if (problems.length === 0) {
    console.log(file + ' is ready: ' + quiz.name + ', ' + quiz.questions.length + ' questions, every one with a fact and sources.');
    return 0;
  }
  console.error(file + ' has ' + problems.length + ' problem' + (problems.length === 1 ? '' : 's') + ':');
  problems.forEach(function (p) { console.error('  - ' + p); });
  return 1;
}

module.exports = { checkQuiz: checkQuiz, loadQuiz: loadQuiz, contrastWithWhite: contrastWithWhite, main: main };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
