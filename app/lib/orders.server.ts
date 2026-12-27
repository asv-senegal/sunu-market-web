import { api, formError } from './api.server';
import { zoneOf } from './zone.server';

/** Heure saisie dans le fuseau du pays (« 2026-12-27T10:00 »), rendue en temps universel. */
function enUtc(local: string, fuseau: string) {
  const lu = new Date(`${local}:00Z`);
  if (Number.isNaN(+lu)) return undefined;
  const sur = new Date(`${lu.toLocaleString('sv-SE', { timeZone: fuseau }).replace(' ', 'T')}Z`);
  return new Date(+lu - (+sur - +lu)).toISOString();
}

// Action partagée : changement d'état et avis
export async function orderAction(request: Request) {
  const f = await request.formData();
  const id = f.get('id');
  if (f.get('intent') === 'review') {
    const r = await api(request, `/orders/${id}/review`, { json: { rating: Number(f.get('rating')), tags: f.getAll('tags'), comment: f.get('comment') || undefined } });
    return r.ok ? { ok: true, id } : { ...formError(r), id };
  }
  const meetingAt = f.get('meetingAt') ? enUtc(String(f.get('meetingAt')), (await zoneOf(request))?.timezone || 'UTC') : undefined;
  const r = await api(request, `/orders/${id}/status`, { json: { status: f.get('status'), meetingPlace: f.get('meetingPlace') || undefined, meetingAt } });
  return r.ok ? { ok: true, id } : { ...formError(r), id };
}
