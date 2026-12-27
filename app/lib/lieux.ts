// Sénégal : régions, communes et quartiers, pour choisir un lieu en trois temps. Les autres pays saisissent leur ville et leur quartier.
export const REGIONS_SN = ['Dakar', 'Diourbel', 'Fatick', 'Kaffrine', 'Kaolack', 'Kédougou', 'Kolda', 'Louga', 'Matam', 'Saint-Louis', 'Sédhiou', 'Tambacounda', 'Thiès', 'Ziguinchor'];

export const COMMUNES: Record<string, string[]> = {
  Dakar: ['Almadies', 'Diamniadio', 'Dieuppeul', 'Fann', 'Grand Yoff', 'Guédiawaye', 'HLM', 'Keur Massar', 'Liberté', 'Médina', 'Mermoz', 'Ngor', 'Ouakam', 'Parcelles Assainies', 'Pikine', 'Plateau', 'Point E', 'Rufisque', 'Sacré-Cœur', 'Thiaroye', 'Yoff'],
  Thiès: ['Thiès', 'Mbour', 'Tivaouane', 'Saly', 'Joal-Fadiouth', 'Khombole'], 'Saint-Louis': ['Saint-Louis', 'Richard-Toll', 'Dagana', 'Podor'],
  Diourbel: ['Diourbel', 'Touba', 'Mbacké', 'Bambey'], Kaolack: ['Kaolack', 'Nioro Du Rip', 'Guinguinéo'], Ziguinchor: ['Ziguinchor', 'Bignona', 'Oussouye'],
  Louga: ['Louga', 'Linguère', 'Kébémer'], Fatick: ['Fatick', 'Foundiougne', 'Gossas'], Kolda: ['Kolda', 'Vélingara', 'Médina Yoro Foulah'], Tambacounda: ['Tambacounda', 'Bakel', 'Goudiry', 'Koumpentoum'],
  Kaffrine: ['Kaffrine', 'Koungheul', 'Birkilane'], Matam: ['Matam', 'Ourossogui', 'Kanel'], Sédhiou: ['Sédhiou', 'Goudomp', 'Bounkiling'], Kédougou: ['Kédougou', 'Saraya', 'Salémata'],
};
export const QUARTIERS: Record<string, string[]> = {
  Médina: ['Tilène', 'Gibraltar'], Ouakam: ['Mamelles', 'Cité Avion', 'Taglou'], 'Parcelles Assainies': ['Unité 10', 'Unité 17', 'Unité 26'], Yoff: ['Layène', 'Ndénatte', 'Tonghor'],
  Mbour: ['Diamaguène', 'Santessou', 'Téfess'], Thiès: ['Dixième', 'Grand Thiès', 'Randoulène'], 'Saint-Louis': ['Guet Ndar', 'Île Nord', 'Ndar Toute', 'Sor'],
};
/** Point de départ de la carte de chaque marché ouvert. */
export const CENTRE: Record<string, [number, number]> = { SN: [-17.455, 14.715] };
