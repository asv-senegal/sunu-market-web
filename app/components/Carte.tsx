// Carte des boutiques (MapLibre, tuiles OpenFreeMap, données OpenStreetMap). Le code de la carte n'est chargé que sur les pages qui l'affichent.
import { useEffect, useRef, useState } from 'react';
import { useTr } from '~/lib/i18n';
import { CENTRE } from '~/lib/lieux';

export type Point = { id: string; name: string; lat: number; lng: number; photo: string; provisional?: boolean };
type Props = { points?: Point[]; choisi?: string | null; onChoisir?: (id: string) => void; moi?: { lat: number; lng: number } | null; onPlacer?: (p: { lat: number; lng: number }) => void; className?: string };

export function Carte({ points = [], choisi, onChoisir, moi, onPlacer, className = '' }: Props) {
  const { tr, zone } = useTr();
  const boite = useRef<HTMLDivElement>(null);
  const lib = useRef<any>(null), carte = useRef<any>(null), bulles = useRef(new Map<string, any>()), ici = useRef<any>(null);
  const choisir = useRef(onChoisir), placer = useRef(onPlacer);
  choisir.current = onChoisir; placer.current = onPlacer;
  const [etat, setEtat] = useState<'attente' | 'prete' | 'panne'>('attente');

  useEffect(() => {
    let fini = false;
    (async () => {
      try {
        const [m, w] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'), import('maplibre-gl/dist/maplibre-gl.css')]);
        if (fini || !boite.current) return;
        m.setWorkerUrl(w.default); lib.current = m;
        const depart = points[0] && !CENTRE[zone.code] ? [points[0].lng, points[0].lat] : CENTRE[zone.code] || [0, 10];
        const c = new m.Map({ container: boite.current, style: 'https://tiles.openfreemap.org/styles/liberty', center: depart as [number, number], zoom: 11.6, attributionControl: { compact: true }, cooperativeGestures: !!placer.current,
          locale: { 'NavigationControl.ZoomIn': tr('Agrandir'), 'NavigationControl.ZoomOut': tr('Réduire'), 'CooperativeGesturesHandler.WindowsHelpText': tr('Ctrl et molette pour agrandir la carte'), 'CooperativeGesturesHandler.MacHelpText': tr('⌘ et molette pour agrandir la carte'), 'CooperativeGesturesHandler.MobileHelpText': tr('Deux doigts pour bouger la carte') } });
        c.addControl(new m.NavigationControl({ showCompass: false }), 'top-right');
        c.on('click', (e: any) => placer.current?.({ lat: +e.lngLat.lat.toFixed(6), lng: +e.lngLat.lng.toFixed(6) }));
        carte.current = c; setEtat('prete');
      } catch { if (!fini) setEtat('panne'); }
    })();
    return () => { fini = true; carte.current?.remove(); carte.current = null; bulles.current.clear(); };
  }, []);

  // Une bulle photo par boutique
  useEffect(() => {
    if (etat !== 'prete') return;
    const garde = new Set(points.map((p) => p.id));
    for (const [id, b] of bulles.current) if (!garde.has(id)) { b.remove(); bulles.current.delete(id); }
    for (const p of points) {
      if (bulles.current.has(p.id)) continue;
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'bulle-carte'; el.setAttribute('aria-label', p.name);
      const im = document.createElement('img'); im.src = p.photo; im.alt = ''; el.append(im);
      const nom = document.createElement('span'); nom.textContent = p.name; el.append(nom);
      el.addEventListener('click', (e) => { e.stopPropagation(); choisir.current?.(p.id); });
      bulles.current.set(p.id, new lib.current.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(carte.current));
    }
  }, [etat, points]);

  useEffect(() => {
    if (etat !== 'prete') return;
    for (const [id, b] of bulles.current) b.getElement().toggleAttribute('data-choisi', id === choisi);
    const p = points.find((x) => x.id === choisi);
    if (p) carte.current.easeTo({ center: [p.lng, p.lat], zoom: Math.max(carte.current.getZoom(), 13.5), duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700 });
  }, [etat, choisi, points]);

  useEffect(() => {
    if (etat !== 'prete') return;
    ici.current?.remove(); ici.current = null;
    if (!moi) return;
    let element: HTMLElement | undefined;
    if (!onPlacer) { element = document.createElement('span'); element.className = 'moi-carte'; element.title = tr('Vous êtes ici'); }
    ici.current = new lib.current.Marker(element ? { element } : { color: '#C94310' }).setLngLat([moi.lng, moi.lat]).addTo(carte.current);
    carte.current.easeTo({ center: [moi.lng, moi.lat], zoom: Math.max(carte.current.getZoom(), 13), duration: 500 });
  }, [etat, moi?.lat, moi?.lng]);

  return (
    <div className={`relative bg-sable-2 overflow-hidden ${className}`}>
      <div ref={boite} className="size-full" role="application" aria-label={tr('Carte des boutiques')} />
      {etat !== 'prete' && <p className="absolute inset-0 flex items-center justify-center text-sm text-muted p-6 text-center" role="status">{etat === 'panne' ? tr('La carte ne s’affiche pas sur cet appareil. La liste des boutiques reste disponible.') : tr('La carte arrive…')}</p>}
    </div>
  );
}
/** Distance à vol d'oiseau, en kilomètres. */
export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const itineraire = (p: { lat: number; lng: number }) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
