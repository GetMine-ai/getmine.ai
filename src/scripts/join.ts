/**
 * The waiting list's pages (src/layouts/JoinPage.astro). The server decides
 * everything: who is eligible, what a link gives, what a confirmed email means.
 * These pages ask, show the answer and never claim more than it says.
 *
 * A link's token arrives in the address's fragment, which no server or log sees.
 * It leaves the address bar at once and is kept in this history entry, so a
 * reload of the same tab still has it. Nothing is written to browser storage, and
 * nothing here is counted.
 */
import { apiConfigured, apiOrigin } from '../data/api';
import { findCountry, matchCountries } from '../data/countries';

const main = document.querySelector<HTMLElement>('[data-journey]')!;
const one = <T extends HTMLElement>(selector: string, within: ParentNode = main) =>
  within.querySelector<T>(selector)!;
const all = (selector: string) => main.querySelectorAll<HTMLElement>(selector);

type Link = Partial<Record<'invitation' | 'token' | 'state' | 'until' | 'from', string>>;

function readLink(): Link {
  if (window.location.hash.length > 1) {
    const link: Link = Object.fromEntries(new URLSearchParams(window.location.hash.slice(1)));
    window.history.replaceState({ ...window.history.state, link }, '', window.location.pathname + window.location.search);
    return link;
  }
  return window.history.state?.link ?? {};
}
const link = readLink();
// Another of our emailed links opened in this same tab changes the fragment alone.
window.addEventListener('hashchange', () => { if (window.location.hash.length > 1) window.location.reload(); });

/** The answer's status and body. Throws when the server was not reached. */
async function ask(path: string, body?: object, timeout = 20_000) {
  if (!apiConfigured && !['getmine.ai', 'www.getmine.ai'].includes(window.location.hostname)) {
    throw new Error('no server for this copy of the site');
  }
  const response = await fetch(apiOrigin + path, {
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(timeout),
  });
  const answer: Record<string, unknown> = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, answer };
}

let shown = '';
/** Show one state. Every state after the first moves focus to its heading. */
function show(state: string) {
  all('[data-state]').forEach((section) => { section.hidden = section.dataset.state !== state; });
  one('[data-panel]').hidden = false;
  if (shown && shown !== state) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const heading = Array.from(all(`[data-state="${state}"] h1`)).find((h1) => h1.offsetParent);
    heading?.focus({ preventScroll: true });
  }
  shown = state;
}

/** The message above the action in the state on screen; no text takes it away. */
function say(text = '', title = '') {
  const banner = main.querySelector<HTMLElement>(`[data-state="${shown}"] [data-banner]`);
  if (!banner) return;
  one('[data-banner-title]', banner).textContent = title;
  one('[data-banner-title]', banner).hidden = !title;
  one('[data-banner-text]', banner).textContent = text;
  one('.wl-banner', banner).hidden = !text && !title;
}
const OFFLINE = 'You’re currently offline.';
const WENT_WRONG = 'Something went wrong. Please try again.';
const TRY_LATER = 'Please try again later.';
/** A server that asked us to slow down. */
class Busy extends Error {}

/** Run one press at a time. The button keeps its focus while it works. */
function press(button: HTMLElement, action: () => Promise<void>) {
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    button.setAttribute('aria-disabled', 'true');
    say();
    try {
      await action();
    } catch (error) {
      if (navigator.onLine) say(error instanceof Busy ? TRY_LATER : WENT_WRONG);
      else say('', OFFLINE);
    } finally {
      button.removeAttribute('aria-disabled');
    }
  });
}

// ---- /join ----

/** As long as the page waits before it shows the ordinary form. */
const ANSWER_MS = 2_000;
/** The server sends one email a minute to an address: sooner, "Sent again." would be untrue. */
const RESEND_SECONDS = 60;

async function startForm() {
  const partner = new URLSearchParams(window.location.search).get('partner') || undefined;
  let offer: { invitation?: string; partner?: string } =
    link.invitation ? { invitation: link.invitation } : partner ? { partner } : {};
  const sendOn = () => window.location.replace(partner === 'pkb' ? '/pkb' : '/');
  const closed = async () => {
    const { answer } = await ask('/api/v1/onboarding/availability', undefined, ANSWER_MS);
    return answer.entry === 'download';
  };

  const form = one<HTMLFormElement>('[data-form]');
  const submit = one<HTMLButtonElement>('[type="submit"]', form);
  const submitLabel = one('[data-submit-label]', form);
  const field = (id: string) => one<HTMLInputElement>(`#${id}`, form);
  let joinLabel = 'Join the waiting list';

  const showOffer = (kind: 'standard' | 'member' | 'partner') => {
    all('[data-offer]').forEach((head) => { head.hidden = head.dataset.offer !== kind; });
    joinLabel = kind === 'standard' ? 'Join the waiting list' : 'Join the priority waiting list';
    submitLabel.textContent = joinLabel;
  };
  one('[data-standard]').addEventListener('click', () => {
    offer = {};
    window.history.replaceState({ ...window.history.state, link: {} }, '', window.location.pathname);
    show('form');
  });

  // ---- the fields ----
  // The server's own rule for a name, which it writes into an email.
  const NAME = /^(?=.*\p{L})(?:[\p{L}\p{M} '’‘ʼ·‐-]|\.(?= |$)){1,60}$/u;
  const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
  const value = (id: string) => field(id).value.trim().replace(/\s+/g, ' ');
  const fields: Record<string, { valid: () => boolean; error: string }> = {
    firstName: { valid: () => NAME.test(value('firstName')), error: 'Enter your first name.' },
    lastName: { valid: () => NAME.test(value('lastName')), error: 'Enter your last name.' },
    email: { valid: () => EMAIL.test(value('email')), error: 'Enter an email address like name@example.com.' },
    country: { valid: () => Boolean(findCountry(value('country'))), error: 'Choose your country of residence.' },
    adult: { valid: () => field('adult').checked, error: 'You need to be 18 or over to join.' },
  };
  const fail = (id: string, text: string) => {
    const error = one(`#${id}-error`, form);
    one('span', error).textContent = text;
    error.hidden = !text;
    if (text) field(id).setAttribute('aria-invalid', 'true');
    else field(id).removeAttribute('aria-invalid');
  };
  const tick = (id: string) => field(id).closest('.wl-input')?.classList.toggle('is-filled', fields[id].valid());
  for (const id of Object.keys(fields)) {
    for (const event of ['input', 'change']) {
      field(id).addEventListener(event, () => {
        tick(id);
        if (fields[id].valid()) fail(id, '');
      });
    }
  }
  startCountry(field('country'), one('#country-list', form));

  // ---- sending ----
  type Sent = 'sent' | 'closed' | 'ineligible' | 'unsent' | 'later' | 'failed' | 'offline';
  const send = async (): Promise<Sent> => {
    if (!navigator.onLine) return 'offline';
    try {
      const { status, answer } = await ask('/api/v1/onboarding/join', {
        firstName: value('firstName'),
        lastName: value('lastName'),
        email: value('email'),
        country: findCountry(value('country'))?.[0],
        adult: field('adult').checked,
        ...offer,
      });
      if (status === 202) return 'sent';
      if (status === 409) return 'closed';
      if (status === 429) return 'later';
      if (answer.error === 'email_not_eligible') return 'ineligible';
      return answer.error === 'email_unavailable' ? 'unsent' : 'failed';
    } catch {
      return navigator.onLine ? 'failed' : 'offline';
    }
  };
  const sayFailure = (result: Sent) => {
    if (result === 'offline') say('Your details are still on this page. Reconnect to finish joining.', OFFLINE);
    else if (result === 'unsent') say('Your details are saved. Try again to receive your confirmation link.', 'We couldn’t send your email just now.');
    else say(result === 'later' ? TRY_LATER : WENT_WRONG);
  };

  let busy = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    say();
    const wrong = Object.keys(fields).filter((id) => !fields[id].valid());
    for (const id of Object.keys(fields)) fail(id, wrong.includes(id) ? fields[id].error : '');
    if (wrong.length) { field(wrong[0]).focus(); return; }

    busy = true;
    submit.setAttribute('aria-disabled', 'true');
    const result = await send();
    busy = false;
    submit.removeAttribute('aria-disabled');
    if (result === 'closed') { sendOn(); return; }
    submitLabel.textContent = joinLabel;
    if (result === 'ineligible') {
      fail('email', 'Use a different email address.');
      field('email').focus();
    } else if (result === 'sent') {
      one('[data-address]').textContent = value('email');
      one('[data-resent]').hidden = true;
      show('sent');
      countDown();
    } else {
      sayFailure(result);
      submitLabel.textContent = 'Try again';
      one('[data-state="form"] [data-banner] .wl-banner').scrollIntoView({ block: 'center' });
    }
  });

  // ---- check your email ----
  const resend = one<HTMLButtonElement>('[data-resend]');
  const resendLabel = one('[data-resend-label]');
  let timer = 0;
  const countDown = () => {
    window.clearInterval(timer);
    const from = Date.now();
    const update = () => {
      const left = RESEND_SECONDS - Math.floor((Date.now() - from) / 1000);
      resend.setAttribute('aria-disabled', String(left > 0));
      resendLabel.textContent = left > 0
        ? `Send again in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Send again';
      if (left <= 0) window.clearInterval(timer);
    };
    update();
    timer = window.setInterval(update, 1000);
  };
  resend.addEventListener('click', async () => {
    if (resend.getAttribute('aria-disabled') === 'true') return;
    resend.setAttribute('aria-disabled', 'true');
    one('[data-resent]').hidden = true;
    say();
    const result = await send();
    if (result === 'closed') { sendOn(); return; }
    if (result === 'sent') {
      one('[data-resent]').hidden = false;
      countDown();
    } else {
      resend.removeAttribute('aria-disabled');
      sayFailure(result);
    }
  });
  one('[data-different]').addEventListener('click', () => {
    show('form');
    field('email').focus();
    field('email').select();
  });

  // ---- which form ----
  one('[data-intro="join"]').hidden = link.from === 'beta';
  one('[data-intro="beta"]').hidden = link.from !== 'beta';
  // Text the browser kept through a reload.
  Object.keys(fields).forEach(tick);

  const check = Object.keys(offer).length
    ? ask('/api/v1/onboarding/join/offer', offer, ANSWER_MS).catch(() => undefined) : undefined;
  if (await closed().catch(() => false)) { sendOn(); return; }
  const checked = await check;
  if (checked?.ok && checked.answer.status === 'valid') {
    const partnerName = String(checked.answer.name ?? offer.partner ?? '');
    all('[data-partner]').forEach((name) => { name.textContent = partnerName; });
    showOffer(offer.invitation ? 'member' : 'partner');
  } else if (checked?.ok && checked.answer.status === 'used') {
    show('used');
    return;
  } else if (checked?.ok) {
    // A link that gives nothing: said plainly, and the ordinary form.
    offer = {};
    one('[data-no-priority]').hidden = false;
  }
  // Not answered: no claim is made, and the link still travels with the form.
  show('form');
}

/** The country field: a list to search (the ARIA combobox pattern). Nothing is
 *  chosen until the person chooses it or types its whole name. */
function startCountry(input: HTMLInputElement, list: HTMLElement) {
  let active = -1;
  const options = () => Array.from(list.children) as HTMLElement[];
  const setActive = (index: number) => {
    active = index;
    options().forEach((option, i) => option.setAttribute('aria-selected', String(i === index)));
    const option = options()[index];
    if (option) {
      input.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  };
  const choose = (name: string) => {
    input.value = name;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    close();
  };
  const open = (typed: string) => {
    list.replaceChildren(...matchCountries(typed).map(([code, name]) => {
      const option = document.createElement('li');
      option.id = `country-${code}`;
      option.setAttribute('role', 'option');
      option.dataset.name = name;
      const at = typed.trim() ? name.toLowerCase().indexOf(typed.trim().toLowerCase()) : -1;
      const text = document.createElement('span');
      if (at < 0) text.textContent = name;
      else {
        const match = document.createElement('b');
        match.textContent = name.slice(at, at + typed.trim().length);
        text.append(name.slice(0, at), match, name.slice(at + typed.trim().length));
      }
      option.append(text);
      return option;
    }));
    list.hidden = !list.children.length;
    input.setAttribute('aria-expanded', String(!list.hidden));
    list.scrollTop = 0;
    setActive(-1);
  };

  // A browser's autofill writes here too: it opens nothing.
  input.addEventListener('input', () => { if (document.activeElement === input) open(input.value); });
  input.addEventListener('click', () => { if (list.hidden) open(findCountry(input.value) ? '' : input.value); else close(); });
  input.addEventListener('blur', () => {
    const named = findCountry(input.value);
    if (named && input.value !== named[1]) choose(named[1]);
    else close();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (list.hidden) open(findCountry(input.value) ? '' : input.value);
      const count = options().length;
      if (count) setActive(event.key === 'ArrowDown' ? (active + 1) % count : (active <= 0 ? count : active) - 1);
    } else if (event.key === 'Enter' && !list.hidden) {
      event.preventDefault();
      const option = options()[active];
      const named = findCountry(input.value);
      if (option) choose(option.dataset.name!);
      else if (named) choose(named[1]);
    } else if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
    }
  });
  // The field keeps its focus while the list is pressed or scrolled.
  list.addEventListener('pointerdown', (event) => { if (event.pointerType === 'mouse') event.preventDefault(); });
  list.addEventListener('mousedown', (event) => event.preventDefault());
  list.addEventListener('click', (event) => {
    const option = (event.target as HTMLElement).closest<HTMLElement>('[data-name]');
    if (option) choose(option.dataset.name!);
  });
}

// ---- a confirmed email ----

function showConfirmed(state: string, details: Record<string, unknown> = {}) {
  const priority = state === 'priority' || state === 'upgraded';
  if (state !== 'standard' && !priority) {
    show(['already', 'ready', 'manual_review'].includes(state) ? state : 'invalid');
    return;
  }
  const on: Record<string, boolean> = {
    standard: !priority, priority, upgraded: state === 'upgraded', granted: state === 'priority',
  };
  all('[data-for]').forEach((part) => { part.hidden = !on[part.dataset.for!]; });
  // Someone else confirmed with the same invitation first: this person joined without it.
  one('[data-spent]').hidden = priority || details.invitation !== 'used';
  if (typeof details.firstName === 'string') {
    one('[data-name] .nm').textContent = details.firstName;
    one('[data-name]').hidden = false;
  }
  if (typeof details.email === 'string') {
    one('[data-email] span').textContent = details.email;
    one('[data-email]').hidden = false;
  }
  show('waiting');
}

function startShare() {
  const dialog = main.querySelector<HTMLDialogElement>('[data-share]');
  if (!dialog) return;
  const copy = one<HTMLButtonElement>('[data-share-copy]', dialog);
  const status = one('[data-share-status]', dialog);
  one('[data-share-open]').addEventListener('click', () => { status.textContent = ''; dialog.showModal(); copy.focus(); });
  one('[data-share-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right
      || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  copy.addEventListener('click', async () => {
    const url = copy.dataset.shareCopy!;
    try {
      await navigator.clipboard.writeText(url);
      copy.textContent = 'Copied';
      status.textContent = 'Link copied';
      window.setTimeout(() => { copy.textContent = 'Copy link'; }, 1800);
    } catch {
      status.textContent = `Copy unavailable. Share this link: ${url}`;
    }
  });
}

// ---- the pages the emails open: a button, then one POST ----

/** Busy or not ready says nothing about the link: the person presses again. */
async function spend(path: string) {
  const result = await ask(path, { token: link.token });
  if (result.status === 429) throw new Busy();
  if (result.status >= 500) throw new Error('try again');
  return result;
}

function startConfirm() {
  press(one('[data-act]'), async () => {
    const { answer } = await spend('/onboarding/verify');
    const { outcome } = answer;
    if (outcome === 'expired') show('expired');
    else if (outcome !== 'waiting') showConfirmed(String(outcome), answer);
    else showConfirmed(answer.upgraded ? 'upgraded' : answer.priority ? 'priority' : 'standard', answer);
  });
  press(one('[data-renew]'), async () => {
    const { ok } = await spend('/onboarding/verify/resend');
    if (ok) show('sent');
    else showConfirmed('invalid');
  });
}

function startAccept() {
  const until = new Date(Number(link.until));
  if (link.until && !Number.isNaN(until.getTime())) {
    one('[data-until] strong').textContent = until.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' });
    one('[data-until]').hidden = false;
  }
  press(one('[data-act]'), async () => {
    const { answer } = await spend('/api/v1/onboarding/offer/accept');
    if (answer.state === 'queued') { show('expired'); return; }
    // `installed`: GetMine already has the place. No state: the link names no one.
    if (answer.state !== 'accepted') { show('invalid'); return; }
    // The server's own download link, never the site's installers: it hands out the ones
    // meant for a person with a code. `p` picks the computer.
    all('[data-platform]').forEach((button) => {
      const download = new URL(String(answer.download));
      download.searchParams.set('p', button.dataset.platform!);
      (button as HTMLAnchorElement).href = download.href;
    });
    const pkb = answer.source === 'partner:pkb';
    all('[data-source]').forEach((block) => { block.hidden = (block.dataset.source === 'pkb') !== pkb; });
    // The code in the email, shown again. It stays on this page and is kept nowhere.
    all('[data-code]').forEach((code) => {
      code.textContent = typeof answer.code === 'string' ? answer.code : '';
      code.hidden = !code.textContent;
    });
    show(document.documentElement.dataset.deviceClass === 'mobile' ? 'accepted-phone' : 'accepted');
  });
}

function startLeave() {
  press(one('[data-act]'), async () => {
    const { ok, answer } = await spend('/api/v1/onboarding/withdraw');
    show(ok ? 'left' : answer.error === 'waiting_in_app' ? 'waiting_in_app' : 'invalid');
  });
}

startShare();
const journey = main.dataset.journey;
if (journey === 'form') void startForm();
else if (journey === 'confirmed') showConfirmed(link.state ?? '');
else {
  if (journey === 'confirm') startConfirm();
  else if (journey === 'accept') startAccept();
  else startLeave();
  show(link.token ? 'ask' : 'invalid');
}
