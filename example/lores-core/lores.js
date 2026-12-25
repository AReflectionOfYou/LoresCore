/*
 * LoresCore: the shared engine for the Lore trivia games.
 * https://github.com/AReflectionOfYou/LoresCore
 *
 * A game page loads its own quiz.js (which sets window.LORE_QUIZ), then this file.
 * This is a plain script, not a module, so a game opens by double-clicking index.html.
 * It knows nothing about any topic: every word a player reads comes from quiz.js,
 * apart from the engine's own labels (Start, Next, Correct, Not quite and so on).
 *
 * Code under MIT, see LICENSE.
 */
(function (root) {
  'use strict';

  var VERSION = '0.1.0';
  var PER_TIER = 5;
  var RIGHT = '\u{1F7E9}'; // green square
  var MISSED = '\u2B1C'; // white square

  // ---- Pure parts, used by the page and by the tests ----

  // The questions in play order: tier 1, then 2, then 3, keeping the order given within a tier.
  function orderQuestions(quiz) {
    return quiz.questions
      .map(function (q, i) { return { q: q, i: i }; })
      .sort(function (a, b) { return (a.q.tier - b.q.tier) || (a.i - b.i); })
      .map(function (x) { return x.q; });
  }

  function scoreOf(results) {
    return results.filter(Boolean).length;
  }

  // The title whose lowest score is the highest one at or below the score.
  function titleFor(titles, score) {
    var best = null;
    titles.forEach(function (t) {
      if (t.min <= score && (best === null || t.min > best.min)) best = t;
    });
    return best ? best.title : '';
  }

  // Rows of five squares, one row per tier, in play order.
  function squareRows(results) {
    var rows = [];
    for (var i = 0; i < results.length; i += PER_TIER) {
      rows.push(results.slice(i, i + PER_TIER).map(function (r) { return r ? RIGHT : MISSED; }).join(''));
    }
    return rows;
  }

  function shareText(quiz, results) {
    var score = scoreOf(results);
    return [quiz.name + ': ' + score + '/' + results.length, titleFor(quiz.titles, score)]
      .concat(squareRows(results), [quiz.url])
      .join('\n');
  }

  var LoresCore = {
    version: VERSION,
    orderQuestions: orderQuestions,
    scoreOf: scoreOf,
    titleFor: titleFor,
    squareRows: squareRows,
    shareText: shareText,
    start: start
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = LoresCore;
    return;
  }
  root.LoresCore = LoresCore;

  // ---- The page ----

  var doc = root.document;

  function el(tag, attrs) {
    var node = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'onclick') node.addEventListener('click', attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var child = arguments[i];
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === 'string' ? doc.createTextNode(child) : child);
    }
    return node;
  }

  function newTabLink(href, text) {
    return el('a', { href: href, target: '_blank', rel: 'noopener' },
      text, el('span', { class: 'lore-sr', text: ' (opens in a new tab)' }));
  }

  function copyright(quiz) {
    return el('p', { class: 'lore-copyright' },
      '\u00A9 ' + quiz.year + ' Michael A. Heroux. Code under ',
      el('a', { href: 'https://opensource.org/license/mit', text: 'MIT' }),
      ', content under ',
      el('a', { href: 'https://creativecommons.org/licenses/by/4.0/', text: 'CC BY 4.0' }),
      '.');
  }

  function notice(quiz) {
    return quiz.notice ? el('p', { class: 'lore-notice', text: quiz.notice }) : null;
  }

  function start(quiz, mount) {
    var questions = orderQuestions(quiz);
    var state = { i: 0, results: [] };

    doc.title = quiz.name;
    mount.style.setProperty('--lore-color', quiz.color);

    function show(screen, focusTarget) {
      mount.replaceChildren(screen);
      root.scrollTo(0, 0);
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }

    // The first screen. Focus stays where the browser puts it on load; later screens move focus
    // to their heading so a screen reader announces the change.
    function startScreen() {
      show(el('main', { class: 'lore lore-start' },
        el('h1', { text: quiz.name }),
        el('p', { class: 'lore-intro', text: quiz.intro }),
        el('p', { class: 'lore-caption', text: quiz.caption }),
        el('button', { class: 'lore-primary', type: 'button', onclick: playFromStart, text: 'Start' }),
        notice(quiz),
        copyright(quiz)), null);
    }

    function playFromStart() {
      state = { i: 0, results: [] };
      questionScreen();
    }

    function questionScreen() {
      var q = questions[state.i];
      var answered = false;
      var heading = el('h1', { class: 'lore-question', id: 'lore-q', tabindex: '-1', text: q.question });
      var feedback = el('section', { class: 'lore-feedback', 'aria-labelledby': 'lore-verdict', hidden: '' });
      var buttons = q.options.map(function (option) {
        return el('button', { class: 'lore-option', type: 'button', onclick: function () { choose(option); } },
          el('span', { class: 'lore-option-text', text: option }));
      });

      function choose(option) {
        if (answered) return;
        answered = true;
        var right = option === q.answer;
        state.results.push(right);
        buttons.forEach(function (b, k) {
          var text = q.options[k];
          b.setAttribute('aria-disabled', 'true');
          if (text === q.answer) {
            b.classList.add('lore-right');
            b.appendChild(el('span', { class: 'lore-mark', text: right ? '\u2713 Your answer, right' : '\u2713 Right answer' }));
          } else if (text === option) {
            b.classList.add('lore-wrong');
            b.appendChild(el('span', { class: 'lore-mark', text: '\u2717 Your answer' }));
          }
        });
        var verdict = el('h2', { id: 'lore-verdict', tabindex: '-1', class: right ? 'lore-verdict lore-yes' : 'lore-verdict lore-no' },
          right ? '\u2713 Correct' : '\u2717 Not quite');
        var last = state.i === questions.length - 1;
        [
          verdict,
          right ? null : el('p', { class: 'lore-answer', text: 'The answer is ' + q.answer + '.' }),
          el('p', { class: 'lore-fact', text: q.fact }),
          el('h3', { class: 'lore-sources-heading', text: q.sources.length === 1 ? 'Source' : 'Sources' }),
          el.apply(null, ['ul', { class: 'lore-sources' }].concat(q.sources.map(function (s) {
            return el('li', {}, s.url ? newTabLink(s.url, s.name) : s.name);
          }))),
          el('button', { class: 'lore-primary', type: 'button', onclick: next, text: last ? 'See my score' : 'Next' })
        ].forEach(function (node) { if (node) feedback.appendChild(node); });
        feedback.hidden = false;
        verdict.focus({ preventScroll: true });
        var still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
        verdict.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
      }

      show(el('main', { class: 'lore lore-play' },
        el('p', { class: 'lore-progress' },
          el('span', { class: 'lore-tier', text: quiz.tiers[q.tier - 1] }),
          ' \u00B7 Question ' + (state.i + 1) + ' of ' + questions.length),
        heading,
        el.apply(null, ['div', { class: 'lore-options', role: 'group', 'aria-labelledby': 'lore-q' }].concat(buttons)),
        feedback), heading);
    }

    function next() {
      state.i += 1;
      if (state.i < questions.length) questionScreen();
      else resultsScreen();
    }

    function resultsScreen() {
      var score = scoreOf(state.results);
      var text = shareText(quiz, state.results);
      var heading = el('h1', { tabindex: '-1', text: score + ' out of ' + questions.length });
      var status = el('div', { class: 'lore-status', role: 'status' });

      var rows = quiz.tiers.map(function (tier, t) {
        var slice = state.results.slice(t * PER_TIER, (t + 1) * PER_TIER);
        var right = scoreOf(slice);
        return el.apply(null, ['li', { class: 'lore-row' },
          el('span', { class: 'lore-row-name', text: tier }),
          el.apply(null, ['span', { class: 'lore-squares', role: 'img', 'aria-label': tier + ': ' + right + ' of ' + slice.length + ' right' }]
            .concat(slice.map(function (r) {
              return el('span', { class: r ? 'lore-square lore-square-right' : 'lore-square lore-square-missed', 'aria-hidden': 'true', text: r ? '\u2713' : '' });
            })))]);
      });

      function showByHand(message) {
        var box = el('textarea', { class: 'lore-share-text', readonly: '', rows: '6', 'aria-label': 'Your results' });
        box.value = text;
        status.replaceChildren(el('p', { text: message }), box);
        box.focus();
        box.select();
        box.setSelectionRange(0, box.value.length); // iPhones ignore select() on a read-only box
      }

      function copy() {
        var clip = root.navigator.clipboard;
        if (!clip || !clip.writeText) {
          showByHand('This browser won\u2019t let the game copy. The text is selected below: copy it by hand.');
          return;
        }
        clip.writeText(text).then(function () {
          status.replaceChildren(el('p', { text: 'Copied. Paste it into a message or a note.' }));
        }, function () {
          showByHand('This browser won\u2019t let the game copy. The text is selected below: copy it by hand.');
        });
      }

      function share() {
        root.navigator.share({ text: text }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          showByHand('Sharing didn\u2019t work here. The text is selected below: copy it by hand.');
        });
      }

      var canShare = typeof root.navigator.share === 'function';
      show(el('main', { class: 'lore lore-results' },
        el('p', { class: 'lore-progress', text: quiz.name }),
        heading,
        el('p', { class: 'lore-title', text: titleFor(quiz.titles, score) }),
        el.apply(null, ['ol', { class: 'lore-rows' }].concat(rows)),
        el('div', { class: 'lore-actions' },
          el('button', { class: 'lore-primary', type: 'button', onclick: copy, text: 'Copy results' }),
          canShare ? el('button', { class: 'lore-secondary', type: 'button', onclick: share, text: 'Share' }) : null,
          el('button', { class: 'lore-secondary', type: 'button', onclick: playFromStart, text: 'Play again' })),
        status,
        notice(quiz),
        copyright(quiz)), heading);
    }

    startScreen();
  }

  function boot() {
    var mount = doc.getElementById('lore');
    if (!mount) return;
    var quiz = root.LORE_QUIZ;
    if (!quiz || !Array.isArray(quiz.questions)) {
      mount.replaceChildren(el('main', { class: 'lore' },
        el('h1', { text: 'The questions didn\u2019t load' }),
        el('p', { text: 'Check that quiz.js is in the same folder as index.html, and run node lores-core/check-quiz.js to look for mistakes in it.' })));
      return;
    }
    start(quiz, mount);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
