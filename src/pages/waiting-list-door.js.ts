import door from '../scripts/waitingListDoor.js?raw';
import { apiConfigured, apiOrigin } from '../data/api';

export function GET() {
  const script = door
    .replace('__API__', JSON.stringify(apiOrigin))
    .replace('__CONFIGURED__', String(apiConfigured));
  return new Response(script, { headers: { 'Content-Type': 'application/javascript; charset=utf-8' } });
}
