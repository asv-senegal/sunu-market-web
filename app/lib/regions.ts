// Pays classés par région, en trois niveaux : l'espace francophone de départ (UEMOA, Guinée & CEMAC), le reste de l'Afrique, puis le monde
import type { Zone } from './i18n';

export const REGIONS: { nom: string; niveau: 1 | 2 | 3; codes: string }[] = [
  { nom: 'Afrique De L’Ouest : UEMOA & Guinée', niveau: 1, codes: 'SN BF BJ CI GN GW ML NE TG' },
  { nom: 'Afrique Centrale : CEMAC', niveau: 1, codes: 'CF CG CM GA GQ TD' },
  { nom: 'Autres Pays D’Afrique De L’Ouest', niveau: 2, codes: 'CV GH GM LR MR NG SH SL' },
  { nom: 'Autres Pays D’Afrique Centrale', niveau: 2, codes: 'CD SS ST' },
  { nom: 'Afrique Du Nord', niveau: 2, codes: 'DZ EG EH LY MA SD TN' },
  { nom: 'Afrique De L’Est & Océan Indien', niveau: 2, codes: 'BI DJ ER ET IO KE KM MG MU RE RW SC SO TZ UG YT' },
  { nom: 'Afrique Australe', niveau: 2, codes: 'AO BW LS MW MZ NA SZ ZA ZM ZW' },
  { nom: 'Europe', niveau: 3, codes: 'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA XK' },
  { nom: 'Amérique', niveau: 3, codes: 'AG AI AR AW BB BL BM BO BQ BR BS BZ CA CL CO CR CU CW DM DO EC FK GD GF GL GP GT GY HN HT JM KN KY LC MF MQ MS MX NI PA PE PM PR PY SR SV SX TC TT UM US UY VC VE VG VI' },
  { nom: 'Asie & Moyen-Orient', niveau: 3, codes: 'AE AF AM AZ BD BH BN BT CN GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE' },
  { nom: 'Océanie', niveau: 3, codes: 'AS AU CC CK CX FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV VU WF WS' },
];

/** Les pays d'une liste, groupés par région ; un pays hors liste rejoint « Autres Pays ». */
export function parRegion<T extends Pick<Zone, 'code' | 'name' | 'nameEn'>>(items: T[], langue: string) {
  const nom = (z: T) => (langue === 'en' ? z.nameEn : z.name), vus = new Set<string>();
  const groupes = REGIONS.map((r) => {
    const codes = new Set(r.codes.split(' '));
    const pays = items.filter((z) => codes.has(z.code)).sort((a, b) => nom(a).localeCompare(nom(b), langue));
    pays.forEach((z) => vus.add(z.code));
    return { nom: r.nom, niveau: r.niveau, pays };
  });
  const reste = items.filter((z) => !vus.has(z.code));
  return [...groupes, { nom: 'Autres Pays', niveau: 3 as const, pays: reste }].filter((g) => g.pays.length);
}
