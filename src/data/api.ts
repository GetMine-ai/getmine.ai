/**
 * GetMine's server. The address is the origin of the site's one existing server
 * setting, PUBLIC_REQUEST_SUBMITTED_ENDPOINT (src/scripts/main.ts), so a test
 * build set to a test server uses it for the waiting list too.
 */
const setting = String(import.meta.env.PUBLIC_REQUEST_SUBMITTED_ENDPOINT || '').trim();

export const apiOrigin = new URL(setting || 'https://api.getmine.ai').origin;
/** True when a build names its own server. Without it, only getmine.ai itself asks
 *  the live server anything: a preview or a local copy never does. */
export const apiConfigured = Boolean(setting);
