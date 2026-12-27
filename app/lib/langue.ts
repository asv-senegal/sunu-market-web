// Données de l'API en anglais : « nameEn » ou « category_en » remplacent « name » et « category » quand la page est en anglais
export function langueEn(v: any): any {
  if (Array.isArray(v)) return v.map(langueEn);
  if (!v || typeof v !== 'object') return v;
  const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, langueEn(x)]));
  for (const k of Object.keys(o)) {
    const base = k.replace(/(_en|En)$/, '');
    if (base !== k && base in o && o[k]) o[base] = o[k];
  }
  return o;
}
