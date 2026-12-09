/**
 * What the pages opened from an email may show. Until the server has answered, a
 * page asks and claims nothing, whatever the address says. Only its answer to the
 * token says that someone has a place, until when, has priority, has accepted or
 * has left; anything else is the neutral page. No DOM and no imports,
 * so scripts/waiting-list.test.mjs runs it as it stands.
 */
type Answer = Readonly<Record<string, unknown>>;

export const beforeThePress = (token: unknown) => (token ? 'ask' : 'invalid');

/** POST /onboarding/verify */
export function confirmAnswer(answer: Answer) {
  if (answer.outcome === 'waiting') {
    return answer.upgraded === true ? 'upgraded' : answer.priority === true ? 'priority' : 'standard';
  }
  if (answer.outcome === 'ready' || answer.outcome === 'manual_review' || answer.outcome === 'expired') {
    return answer.outcome;
  }
  return 'invalid';
}

/** POST /api/v1/onboarding/offer, which changes nothing: what the place-ready link
 *  holds. `ready` is a place still theirs, accepted or not: the button is still what
 *  opens the downloads. `ask` is no answer, and the page stays as it was. */
export function offerAnswer(answer: Answer) {
  if (answer.state === 'queued') return { state: 'expired' };
  if (answer.state === 'installed' || answer.error === 'link_unavailable') return { state: 'invalid' };
  if (answer.state !== 'offered' && answer.state !== 'accepted') return { state: 'ask' };
  const { firstName, expiresAt } = answer;
  return {
    state: 'ready',
    firstName: typeof firstName === 'string' ? firstName : '',
    until: answer.state === 'offered' && typeof expiresAt === 'number'
      ? new Date(expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' }) : '',
  };
}

/** POST /api/v1/onboarding/offer/accept. `queued`: the place had gone. `installed`:
 *  GetMine already has it, and nothing is left to do. */
export function acceptAnswer(answer: Answer) {
  return answer.state === 'accepted' ? 'accepted' : answer.state === 'queued' ? 'expired' : 'invalid';
}

/** POST /api/v1/onboarding/withdraw */
export function leaveAnswer(answer: Answer) {
  return answer.state === 'left' ? 'left' : answer.error === 'waiting_in_app' ? 'waiting_in_app' : 'invalid';
}
