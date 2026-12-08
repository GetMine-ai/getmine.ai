/**
 * What the pages opened from an email may show. Before its button is pressed a
 * page asks and claims nothing, whatever the address says. After it, only the
 * server's answer to the token says that someone has a place, has priority, has
 * accepted or has left; anything else is the neutral page. No DOM and no imports,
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

/** POST /api/v1/onboarding/offer/accept. `queued`: the place had gone. `installed`:
 *  GetMine already has it, and nothing is left to do. */
export function acceptAnswer(answer: Answer) {
  return answer.state === 'accepted' ? 'accepted' : answer.state === 'queued' ? 'expired' : 'invalid';
}

/** POST /api/v1/onboarding/withdraw */
export function leaveAnswer(answer: Answer) {
  return answer.state === 'left' ? 'left' : answer.error === 'waiting_in_app' ? 'waiting_in_app' : 'invalid';
}
