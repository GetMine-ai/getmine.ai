// The door: what a new arrival meets. Served as /waiting-list-door.js and loaded
// in the head of every page with a Download or WhatsApp joining button.
//
// It asks the server once per page. `join` turns those buttons into Join the
// waiting list. `download`, an error or no answer within a second leaves the
// page exactly as it was built. The parts that could change keep their space but
// are not painted until then, so nobody sees the wrong button or a jump.
(() => {
  const api = __API__;
  if (!__CONFIGURED__ && !['getmine.ai', 'www.getmine.ai'].includes(location.hostname)) return;

  const WAIT_MS = 1000;
  const root = document.documentElement;
  const page = location.pathname.replace(/\/index\.html$|\.html$|\/$/, '');
  const parsed = new Promise((done) => document.addEventListener('DOMContentLoaded', done, { once: true }));

  const style = document.createElement('style');
  style.textContent = `
html[data-door="asking"] :is(main, .desktop-nav, .desktop-action) { visibility: hidden; }
html[data-door="asking"] main *, html[data-door="asking"] main *::before, html[data-door="asking"] main *::after { animation-play-state: paused !important; }
.wl-hero-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin: 28px 0 0; }
.wl-hero-cta a.dl { padding: 0 32px; color: #060c14; }
.wl-hero-cta a.dl:hover { background: #36cebf; }
.wl-hero-cta span { font: 400 16px/1.4 var(--font-sans); color: #8fa5aa; }
@media (min-width: 48rem) { .wl-hero-cta a.dl { width: auto; } }
@media (max-width: 47.99rem) { .wl-hero-cta span { width: 100%; text-align: center; } }`;
  document.head.append(style);
  root.dataset.door = 'asking';
  const open = () => { delete root.dataset.door; };

  const JOIN = 'Join the waiting list';
  const NOTE = 'No download or WhatsApp needed.';
  const SMALL_GROUPS = 'We’re welcoming people in small groups. Join the waiting list and we’ll email you when you can begin.';
  const say = (selector, text) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = text;
  };

  // The invitation landing: / and /invite.
  const landing = (main) => {
    say('.introduction .eyebrow', 'Waiting list');
    const heading = main.querySelector('h1');
    heading.firstChild.textContent = 'Meet ';
    const line = document.createElement('p');
    line.textContent = SMALL_GROUPS;
    main.querySelector('.story').append(line);
    main.querySelector('.actions').innerHTML =
      `<a class="primary download" href="/join">${JOIN}</a><p class="cta-note">${NOTE}</p>`;
  };

  // The full website: header, menu, hero and closing band.
  const website = () => {
    document.querySelectorAll('a[data-mina-entry]').forEach((link) => link.remove());
    document.querySelectorAll('a[data-desktop-download]').forEach((link) => {
      // Phones hide a download; they can join like anyone else.
      link.removeAttribute('data-desktop-download');
      link.href = '/join';
      link.textContent = JOIN;
    });
    const pill = document.querySelector('.site-hero .pill');
    if (!pill) return;
    pill.lastChild.textContent = 'Waiting list';
    document.querySelector('.site-hero .intro').insertAdjacentHTML('afterend',
      `<div class="wl-hero-cta"><a class="dl" href="/join">${JOIN}</a><span>${NOTE}</span></div>`);
    say('.site-beta .eyebrow', 'In the beta');
    say('.site-beta .ceb', 'Waiting list');
    say('.site-beta .csub', SMALL_GROUPS);
  };

  const join = async () => {
    // The two download pages are the form itself now.
    if (page === '/beta') { location.replace('/join#from=beta'); return; }
    if (page === '/pkb') { location.replace('/join?partner=pkb'); return; }
    // After the page's own scripts, which still expect the buttons they were built with.
    await parsed;
    try {
      const invitation = document.querySelector('main.invite');
      const mina = document.getElementById('text-mina');
      if (invitation) landing(invitation);
      else if (mina) {
        // /meet-mina. A fresh link, without the WhatsApp behaviour of the old one.
        const link = mina.cloneNode();
        link.removeAttribute('id');
        link.href = '/join';
        link.textContent = JOIN;
        // The waiting list has one button colour.
        link.style.background = link.style.borderColor = '#1dbfb0';
        mina.replaceWith(link);
      } else website();
    } finally {
      open();
    }
  };

  const stop = new AbortController();
  setTimeout(() => stop.abort(), WAIT_MS);
  fetch(`${api}/api/v1/onboarding/availability`, {
    credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal,
  })
    .then((answer) => (answer.ok ? answer.json() : {}))
    .then(({ entry }) => (entry === 'join' ? join() : open()))
    .catch(open);
})();
