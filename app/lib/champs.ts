// Champs propres à chaque catégorie : les mêmes pour poser une annonce, filtrer le catalogue et lire une fiche article.
export type Champ = { cle: string; nom: string; valeurs: string[] };

const COULEUR: Champ = { cle: 'couleur', nom: 'Couleur', valeurs: ['Blanc', 'Noir', 'Bleu', 'Rouge', 'Vert', 'Jaune', 'Beige', 'Marron', 'Multicolore'] };
const TAILLE: Champ = { cle: 'taille', nom: 'Taille', valeurs: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Taille Unique'] };
const POINTURE: Champ = { cle: 'pointure', nom: 'Pointure', valeurs: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'] };
const MATIERE: Champ = { cle: 'matiere', nom: 'Matière', valeurs: ['Coton', 'Wax', 'Bazin', 'Lin', 'Cuir', 'Perles', 'Synthétique'] };
const GARANTIE: Champ = { cle: 'garantie', nom: 'Garantie', valeurs: ['Oui', 'Non'] };

export const CHAMPS: Record<string, Champ[]> = {
  femmes: [TAILLE, POINTURE, MATIERE, COULEUR],
  hommes: [TAILLE, POINTURE, MATIERE, COULEUR],
  enfants: [{ cle: 'age', nom: 'Âge', valeurs: ['0 À 12 Mois', '1 À 3 Ans', '4 À 7 Ans', '8 À 12 Ans', '13 Ans Et Plus'] }, COULEUR],
  'maison-et-bureau': [{ cle: 'piece', nom: 'Pièce', valeurs: ['Salon', 'Chambre', 'Cuisine', 'Salle De Bain', 'Bureau', 'Extérieur'] }, { cle: 'matiere', nom: 'Matière', valeurs: ['Bois', 'Métal', 'Tissu', 'Verre', 'Plastique', 'Céramique'] }, COULEUR],
  electronique: [{ cle: 'marque', nom: 'Marque', valeurs: ['Samsung', 'Tecno', 'Infinix', 'Itel', 'Xiaomi', 'Apple', 'HP', 'Dell', 'Lenovo', 'LG', 'Autre Marque'] }, { cle: 'memoire', nom: 'Mémoire', valeurs: ['32 Go', '64 Go', '128 Go', '256 Go', '512 Go Et Plus'] }, GARANTIE],
  artisanat: [{ cle: 'matiere', nom: 'Matière', valeurs: ['Fibre Végétale', 'Bois', 'Cuir', 'Perles', 'Terre Cuite', 'Tissu', 'Métal'] }, { cle: 'origine', nom: 'Fabrication', valeurs: ['Fait Main', 'Atelier Local', 'Importé'] }, COULEUR],
  supermarche: [{ cle: 'origine', nom: 'Origine', valeurs: ['Local', 'Importé'] }, { cle: 'poids', nom: 'Poids', valeurs: ['Moins De 1 kg', '1 À 5 kg', 'Plus De 5 kg'] }, { cle: 'conservation', nom: 'Conservation', valeurs: ['Température Ambiante', 'Au Frais', 'Surgelé'] }],
  'livres-et-loisirs': [{ cle: 'langue', nom: 'Langue', valeurs: ['Français', 'Anglais', 'Arabe', 'Wolof'] }, { cle: 'niveau', nom: 'Niveau', valeurs: ['Primaire', 'Collège', 'Lycée', 'Université', 'Tout Public'] }],
  'sports-et-sante': [{ cle: 'taille', nom: 'Taille', valeurs: ['Taille 3', 'Taille 4', 'Taille 5', 'S', 'M', 'L', 'XL'] }, { cle: 'usage', nom: 'Usage', valeurs: ['Débutant', 'Régulier', 'Club'] }, COULEUR],
  voitures: [{ cle: 'marque', nom: 'Marque', valeurs: ['Toyota', 'Hyundai', 'Peugeot', 'Renault', 'Kia', 'Ford', 'Mercedes', 'Nissan', 'Autre Marque'] }, { cle: 'annee', nom: 'Année', valeurs: ['2020 Et Plus', '2015 À 2019', 'Avant 2015'] }, { cle: 'carburant', nom: 'Carburant', valeurs: ['Essence', 'Diesel', 'Hybride', 'Électrique'] }, { cle: 'boite', nom: 'Boîte', valeurs: ['Manuelle', 'Automatique'] }],
  'autres-categories': [COULEUR],
};
/** L'état « neuf, bon état… » n'a pas de sens pour des denrées. */
export const SANS_ETAT = new Set(['supermarche']);
const NOMS: Record<string, string> = Object.fromEntries(Object.values(CHAMPS).flat().map((c) => [c.cle, c.nom]));
export const nomChamp = (cat: string, cle: string) => CHAMPS[cat]?.find((c) => c.cle === cle)?.nom || NOMS[cle] || cle;
