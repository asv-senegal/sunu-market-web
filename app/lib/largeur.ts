// Largeur des lettres de la police du site (centièmes de cadratin) : classe les liens du plus court au plus long tels qu'ils s'affichent, dans chaque langue
const L: Record<string, number> = {};
for (const [n, lettres] of Object.entries({ 17: "'", 23: 'ij', 25: 'I', 26: ' ’l', 33: '-f', 35: 't', 41: 'r', 47: 'sz', 49: 'L', 51: 'g', 52: 'cvxyç', 53: 'k', 54: 'aeéèêà', 55: 'JPhnu', 56: '+0123456789FS', 58: 'EZoÉÊ', 59: 'Tbdpq', 60: 'BRY', 63: 'K', 64: 'AXÀ', 66: 'UV', 68: 'DHN', 69: '&', 70: 'C', 73: 'G', 75: 'Ow', 77: 'Q', 83: 'm', 84: 'M', 96: 'W' })) for (const c of lettres) L[c] = Number(n);
export const largeur = (texte: string) => [...texte].reduce((n, c) => n + (L[c] ?? 55), 0);
export const enPyramide = <T,>(liste: T[], texte: (x: T) => string) => [...liste].sort((a, b) => largeur(texte(a)) - largeur(texte(b)));
