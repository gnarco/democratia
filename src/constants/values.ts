export interface FundamentalValue {
  id: number
  code: string
  titre: string
  description: string
  ordre: number
}

export const FUNDAMENTAL_VALUES: FundamentalValue[] = [
  {
    id: 1,
    code: 'democratie',
    titre: 'Principes démocratiques',
    description: 'Respecter les principes de la démocratie (participation, liberté, égalité, droits fondamentaux) et de l\'application de la loi.',
    ordre: 1,
  },
  {
    id: 2,
    code: 'republique',
    titre: 'Valeurs républicaines',
    description: 'Reconnaître les valeurs de la République Française (laïque, indivisible et représentative), exiger son respect, son exemplarité et l\'efficience de ses représentants.',
    ordre: 2,
  },
  {
    id: 3,
    code: 'droits_humains',
    titre: 'Droits de l\'Homme et de la Femme',
    description: 'Reconnaître la Déclaration des Droits de l\'Homme et de la Femme comme fondement de notre société.',
    ordre: 3,
  },
  {
    id: 4,
    code: 'budget_equilibre',
    titre: 'Budget équilibré',
    description: 'Accepter le principe obligatoire d\'un Budget équilibré (hors investissements structurels).',
    ordre: 4,
  },
  {
    id: 5,
    code: 'environnement',
    titre: 'Responsabilité environnementale',
    description: 'Reconnaître la pression humaine sur l\'environnement et la nécessité d\'agir.',
    ordre: 5,
  },
  {
    id: 6,
    code: 'europe',
    titre: 'Construction européenne',
    description: 'Reconnaître la participation de la France dans la construction européenne.',
    ordre: 6,
  },
  {
    id: 7,
    code: 'travail',
    titre: 'Valeur du travail',
    description: 'Reconnaître le travail comme valeur fondamentale de vie et de constitution personnelle, de richesse et de retraite.',
    ordre: 7,
  },
]
