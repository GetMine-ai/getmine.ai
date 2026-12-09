import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { builds, pkbBuilds } from '../src/data/builds.ts';
import { acceptAnswer, beforeThePress, confirmAnswer, leaveAnswer, offerAnswer } from '../src/scripts/joinAnswers.ts';
import { countries, findCountry, matchCountries } from '../src/data/countries.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const DOOR = '<script src="/waiting-list-door.js"></script>';

/** Run the door on a page, with the server answering as given. */
async function door(pathname, answer, hostname = 'getmine.ai') {
  const seen = { asked: [], went: undefined };
  const root = { dataset: {} };
  const timers = [];
  vm.runInNewContext(read('dist/waiting-list-door.js'), {
    location: { hostname, pathname, replace: (to) => { seen.went = to; } },
    document: {
      documentElement: root, head: { append() {} }, createElement: () => ({}), addEventListener() {},
    },
    AbortController,
    setTimeout: (run) => timers.push(run),
    fetch: (url, options) => {
      seen.asked.push(url);
      seen.options = options;
      return answer === 'slow'
        ? new Promise((_, fail) => options.signal.addEventListener('abort', () => fail(new Error('aborted'))))
        : answer instanceof Error ? Promise.reject(answer)
          : Promise.resolve({ ok: answer !== 503, json: async () => answer });
    },
  });
  seen.waited = root.dataset.door === 'asking';
  timers.forEach((run) => { if (answer === 'slow') run(); });
  await new Promise((done) => setTimeout(done, 5));
  seen.held = root.dataset.door === 'asking';
  return seen;
}

test('download, an error, a refusal and a slow answer all leave the page as it was built', async () => {
  for (const answer of [{ entry: 'download' }, {}, 503, new Error('offline'), 'slow']) {
    const seen = await door('/beta', answer);
    assert.equal(seen.waited, true);
    assert.equal(seen.held, false, String(answer));
    assert.equal(seen.went, undefined);
  }
});

test('join sends the two download pages to the form, PKB with its partner', async () => {
  for (const path of ['/beta', '/beta/', '/beta.html', '/beta/index.html']) {
    assert.equal((await door(path, { entry: 'join' })).went, '/join#from=beta', path);
  }
  for (const path of ['/pkb', '/pkb/']) {
    assert.equal((await door(path, { entry: 'join' })).went, '/join?partner=pkb', path);
  }
});

test('a preview or a local copy never asks the live server', async () => {
  const seen = await door('/beta', { entry: 'join' }, 'localhost');
  assert.deepEqual(seen.asked, []);
  assert.equal(seen.waited, false);
  const live = await door('/beta', { entry: 'download' });
  assert.deepEqual(live.asked, ['https://api.getmine.ai/api/v1/onboarding/availability']);
  assert.equal(live.options.credentials, 'omit');
  assert.equal(live.options.referrerPolicy, 'no-referrer');
});

test('every page with a joining button asks the door, and no other page does', () => {
  for (const page of ['index', 'invite', 'website', 'meet-mina', 'beta', 'pkb']) {
    assert.ok(read(`dist/${page}.html`).includes(DOOR), page);
  }
  for (const page of ['privacy', 'terms', 'trust', 'press', 'press/pkb-2026-10-19', 'welcome', '404', 'join', 'help/reinstall']) {
    assert.ok(!read(`dist/${page}.html`).includes('waiting-list-door'), page);
  }
});

test('the waiting list pages stay out of search, and the accept page carries no installer of its own', () => {
  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(!/getmine\.ai\/(?:join|help)/.test(sitemap));
  for (const page of ['join', 'join/confirm', 'join/accept', 'join/leave', 'help/reinstall']) {
    const html = read(`dist/${page}.html`);
    assert.ok(html.includes('<meta name="robots" content="noindex">'), page);
    assert.ok(!html.includes('sibforms'), page);
    assert.ok(!/data-site-page/.test(html), page);
  }
  assert.equal(read('dist/join/index.html'), read('dist/join.html'));
  const accept = read('dist/join/accept.html');
  for (const build of [builds.mac, builds.windows, pkbBuilds.mac, pkbBuilds.windows]) assert.ok(!accept.includes(build.url));
  const reinstall = read('dist/help/reinstall.html');
  assert.ok(reinstall.includes(builds.mac.url) && !reinstall.includes(pkbBuilds.mac.url));
});

test('an address alone never says someone has a place, priority, accepted or left', () => {
  assert.ok(!existsSync(new URL('../dist/join/confirmed.html', import.meta.url)));
  assert.equal(beforeThePress(undefined), 'invalid');
  assert.equal(beforeThePress('anything'), 'ask');
  for (const [page, says] of [
    ['confirm', 'Confirm your email Confirm my email'],
    ['accept', 'Welcome to GetMine. Accept your invitation to get started. Accept my place'],
    ['leave', 'Leave the waiting list? We’ll remove your place and stop waiting-list emails. This does not close an existing GetMine account. Leave the waiting list'],
  ]) {
    const html = read(`dist/join/${page}.html`);
    assert.ok(!/<title>[^<]*(?:ready|confirmed|on the)/i.test(html), page);
    // Every state waits, hidden, for the script; the first one only asks.
    const states = html.match(/<section\b[^>]*data-state=[^>]*>/g);
    assert.ok(states.length > 2 && states.every((state) => /\shidden\b/.test(state)), page);
    const ask = html.match(/<section\b[^>]*data-state="ask"[^>]*>([\s\S]*?)<\/section>/)[1];
    const words = ask.replace(/<div class="wl-celebrate[\s\S]*?<\/div>/, '')
      .replace(/<p\b[^>]*data-ready hidden[^>]*>[^<]*<\/p>/, '').replace(/<span\b[^>]*data-until hidden[^>]*>.*?<span[^>]*><\/span>\. ?<\/span>/, '').replace(/<span\b[^>]*data-name[^>]*><\/span>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.equal(words, says, page);
  }
  // The one thing read from a link beside its token and invitation is which form it came from.
  const script = read('src/scripts/join.ts');
  assert.deepEqual([...new Set(script.match(/\blink\.\w+/g))].sort(), ['link.from', 'link.invitation', 'link.token']);
});

test('only the server’s own answer states a result; anything else is the neutral page', () => {
  for (const answer of [{}, { outcome: 'standard' }, { outcome: 'priority' }, { outcome: 'refused' }, { priority: true, upgraded: true }, { state: 'priority' }]) {
    assert.equal(confirmAnswer(answer), 'invalid');
  }
  assert.equal(confirmAnswer({ outcome: 'waiting', priority: false, upgraded: false }), 'standard');
  assert.equal(confirmAnswer({ outcome: 'waiting', priority: true, upgraded: false }), 'priority');
  assert.equal(confirmAnswer({ outcome: 'waiting', priority: true, upgraded: true }), 'upgraded');
  for (const outcome of ['ready', 'manual_review', 'expired']) assert.equal(confirmAnswer({ outcome }), outcome);

  const expiresAt = Date.UTC(2026, 11, 14, 23, 59, 59);
  assert.deepEqual(offerAnswer({ state: 'offered', firstName: 'Alex', expiresAt }), { state: 'ready', firstName: 'Alex', until: '14 December' });
  assert.deepEqual(offerAnswer({ state: 'accepted', firstName: 'Alex', expiresAt }), { state: 'ready', firstName: 'Alex', until: '' });
  assert.equal(offerAnswer({ state: 'queued' }).state, 'expired');
  for (const answer of [{ state: 'installed' }, { error: 'link_unavailable' }]) assert.equal(offerAnswer(answer).state, 'invalid');
  for (const answer of [{}, { firstName: 'Alex', expiresAt }, { error: 'try_again_later' }, { error: 'onboarding_unavailable' }]) {
    assert.deepEqual(offerAnswer(answer), { state: 'ask' });
  }

  assert.equal(acceptAnswer({ state: 'accepted' }), 'accepted');
  assert.equal(acceptAnswer({ state: 'queued' }), 'expired');
  for (const answer of [{}, { state: 'installed' }, { error: 'link_unavailable' }]) assert.equal(acceptAnswer(answer), 'invalid');

  assert.equal(leaveAnswer({ state: 'left' }), 'left');
  assert.equal(leaveAnswer({ error: 'waiting_in_app' }), 'waiting_in_app');
  for (const answer of [{}, { error: 'link_unavailable' }]) assert.equal(leaveAnswer(answer), 'invalid');
});

test('country: the app’s 194, each with its own code, named or searched and never guessed', () => {
  assert.equal(countries.length, 194);
  assert.equal(new Set(countries.map(([code]) => code)).size, 194);
  assert.ok(countries.every(([code]) => /^[A-Z]{2}$/.test(code)));
  for (const text of ['uk', ' England ', 'united kingdom']) assert.equal(findCountry(text)?.[0], 'GB');
  for (const text of ['', 'Uni', 'constructor']) assert.equal(findCountry(text), undefined);
  assert.deepEqual(matchCountries('uk').map(([, name]) => name), ['United Kingdom', 'Ukraine']);
  assert.equal(matchCountries('').length, 194);
});
