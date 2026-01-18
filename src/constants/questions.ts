import { ExpenseCategory, RevenueCategory } from './budget'

export type QuestionCategory =
  | 'redistribution'
  | 'fiscalite'
  | 'role_etat'
  | 'ecologie'
  | 'protection_sociale'
  | 'immigration'
  | 'securite'
  | 'education'
  | 'travail'
  | 'dette'
  | 'europe'
  | 'retraites'
  | 'logement'

export type QuestionLevel =
  | 'decouverte'    // 2min, 5 questions
  | 'essentiel'     // 10min, 25 questions
  | 'approfondi'    // 30min, 75 questions
  | 'expert'        // 60min, mode expert

export interface QuestionOption {
  id: number
  texte: string
  impact: {
    type: 'revenu' | 'depense'
    category: RevenueCategory | ExpenseCategory
    direction: 'increase' | 'decrease'
    magnitude: number // -50 à +50
  }[]
  ideologicalWeight: {
    redistribution?: number      // -100 à +100
    interventionEtat?: number
    ecologie?: number
    liberalisme?: number
    solidarite?: number
  }
}

export interface Question {
  id: string
  code: string
  category: QuestionCategory
  level: QuestionLevel
  titre: string
  description: string
  contexteData?: {
    statistique: string
    valeur: string
    source: string
    annee: number
  }
  options: QuestionOption[]
  ordre: number
}

export const QUESTION_LEVELS: {
  id: QuestionLevel
  nom: string
  duree: string
  questions: number
  description: string
  color: string
}[] = [
  {
    id: 'decouverte',
    nom: 'Découverte',
    duree: '2 min',
    questions: 5,
    description: 'Je suis peu intéressé par les détails et je manque de temps',
    color: 'from-green-500 to-green-600',
  },
  {
    id: 'essentiel',
    nom: 'Essentiel',
    duree: '10 min',
    questions: 25,
    description: 'Je désire approfondir certains aspects qui me semblent cruciaux',
    color: 'from-blue-500 to-blue-600',
  },
  {
    id: 'approfondi',
    nom: 'Approfondi',
    duree: '30 min',
    questions: 75,
    description: 'J\'ai un certain intérêt pour la politique et l\'économie',
    color: 'from-purple-500 to-purple-600',
  },
  {
    id: 'expert',
    nom: 'Expert',
    duree: '60 min',
    questions: 150,
    description: 'Je veux aller le plus loin possible car c\'est un enjeu majeur',
    color: 'from-orange-500 to-orange-600',
  },
]

// Questions niveau Découverte (5 questions essentielles)
export const QUESTIONS_DECOUVERTE: Question[] = [
  {
    id: 'q1-redistribution',
    code: 'richesse_merite',
    category: 'redistribution',
    level: 'decouverte',
    titre: 'Richesse et mérite',
    description: 'Croyez-vous que la société doit surtout viser une répartition équitable des richesses, une récompense accrue du mérite et du risque, ou un équilibre entre les deux ?',
    contexteData: {
      statistique: 'Part du patrimoine détenue par les 10% les plus riches',
      valeur: '50%',
      source: 'INSEE',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Répartition des richesses forte',
        impact: [
          { type: 'revenu', category: 'impot_revenu', direction: 'increase', magnitude: 20 },
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 25 },
        ],
        ideologicalWeight: { redistribution: 80, solidarite: 70 },
      },
      {
        id: 2,
        texte: 'Équilibre',
        impact: [
          { type: 'revenu', category: 'impot_revenu', direction: 'increase', magnitude: 5 },
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { redistribution: 30, solidarite: 40 },
      },
      {
        id: 3,
        texte: 'Récompense du risque',
        impact: [
          { type: 'revenu', category: 'impot_revenu', direction: 'decrease', magnitude: 15 },
          { type: 'revenu', category: 'impot_societes', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { redistribution: -50, liberalisme: 70 },
      },
    ],
    ordre: 1,
  },
  {
    id: 'q2-fiscalite',
    code: 'fiscalite_egalite',
    category: 'fiscalite',
    level: 'decouverte',
    titre: 'Fiscalité et égalité',
    description: 'Faut-il appliquer la même fiscalité à tous (taux uniforme), ou un barème progressif selon les revenus et bénéfices ?',
    contexteData: {
      statistique: 'Taux moyen d\'imposition IR',
      valeur: '9,4%',
      source: 'DGFiP',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Taux uniforme pour tous',
        impact: [
          { type: 'revenu', category: 'impot_revenu', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { liberalisme: 60, redistribution: -40 },
      },
      {
        id: 2,
        texte: 'Légèrement progressif',
        impact: [
          { type: 'revenu', category: 'impot_revenu', direction: 'increase', magnitude: 5 },
        ],
        ideologicalWeight: { redistribution: 30 },
      },
      {
        id: 3,
        texte: 'Fortement progressif',
        impact: [
          { type: 'revenu', category: 'impot_revenu', direction: 'increase', magnitude: 25 },
        ],
        ideologicalWeight: { redistribution: 80, solidarite: 50 },
      },
    ],
    ordre: 2,
  },
  {
    id: 'q3-role-etat',
    code: 'role_etat',
    category: 'role_etat',
    level: 'decouverte',
    titre: 'Rôle de l\'État',
    description: 'L\'État doit-il intervenir activement dans l\'économie et les services publics, ou laisser plus de place à l\'initiative privée ?',
    contexteData: {
      statistique: 'Part des dépenses publiques dans le PIB',
      valeur: '57%',
      source: 'Eurostat',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Intervention active de l\'État',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 20 },
          { type: 'depense', category: 'sante', direction: 'increase', magnitude: 15 },
          { type: 'revenu', category: 'impot_societes', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { interventionEtat: 80, solidarite: 60 },
      },
      {
        id: 2,
        texte: 'Équilibre public/privé',
        impact: [],
        ideologicalWeight: { interventionEtat: 20 },
      },
      {
        id: 3,
        texte: 'Moins d\'État, plus d\'initiative privée',
        impact: [
          { type: 'depense', category: 'autres', direction: 'decrease', magnitude: 20 },
          { type: 'revenu', category: 'impot_societes', direction: 'decrease', magnitude: 15 },
        ],
        ideologicalWeight: { interventionEtat: -60, liberalisme: 80 },
      },
    ],
    ordre: 3,
  },
  {
    id: 'q4-ecologie',
    code: 'transition_ecologique',
    category: 'ecologie',
    level: 'decouverte',
    titre: 'Transition écologique',
    description: 'L\'action écologique doit-elle être prioritaire même si elle coûte cher à court terme ?',
    contexteData: {
      statistique: 'Part du budget consacrée à la transition énergétique',
      valeur: '~3,5%',
      source: 'PLF',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Oui, c\'est prioritaire',
        impact: [
          { type: 'depense', category: 'ecologie', direction: 'increase', magnitude: 50 },
          { type: 'revenu', category: 'ticpe', direction: 'increase', magnitude: 30 },
        ],
        ideologicalWeight: { ecologie: 90 },
      },
      {
        id: 2,
        texte: 'Oui, mais de façon équilibrée',
        impact: [
          { type: 'depense', category: 'ecologie', direction: 'increase', magnitude: 20 },
          { type: 'revenu', category: 'ticpe', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { ecologie: 50 },
      },
      {
        id: 3,
        texte: 'Non, priorité à l\'économie',
        impact: [
          { type: 'depense', category: 'ecologie', direction: 'decrease', magnitude: 15 },
          { type: 'revenu', category: 'ticpe', direction: 'decrease', magnitude: 20 },
        ],
        ideologicalWeight: { ecologie: -40, liberalisme: 40 },
      },
    ],
    ordre: 4,
  },
  {
    id: 'q5-protection-sociale',
    code: 'protection_sociale',
    category: 'protection_sociale',
    level: 'decouverte',
    titre: 'Protection sociale',
    description: 'Souhaitez-vous maintenir un haut niveau de protection sociale, quitte à payer plus d\'impôts ?',
    contexteData: {
      statistique: 'Dépenses sociales en part du PIB',
      valeur: '33%',
      source: 'INSEE',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Oui, très largement',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 30 },
          { type: 'depense', category: 'sante', direction: 'increase', magnitude: 20 },
          { type: 'revenu', category: 'tva', direction: 'increase', magnitude: 5 },
        ],
        ideologicalWeight: { solidarite: 90, redistribution: 60 },
      },
      {
        id: 2,
        texte: 'Modérément',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { solidarite: 40 },
      },
      {
        id: 3,
        texte: 'Non, priorité au pouvoir d\'achat',
        impact: [
          { type: 'depense', category: 'social', direction: 'decrease', magnitude: 20 },
          { type: 'revenu', category: 'tva', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { solidarite: -30, liberalisme: 50 },
      },
    ],
    ordre: 5,
  },
]

// Questions supplémentaires niveau Essentiel
export const QUESTIONS_ESSENTIELLES: Question[] = [
  {
    id: 'q6-immigration',
    code: 'immigration_politique',
    category: 'immigration',
    level: 'essentiel',
    titre: 'Immigration et intégration',
    description: 'Quelle politique d\'immigration la France devrait-elle adopter ?',
    contexteData: {
      statistique: 'Nombre de titres de séjour délivrés par an',
      valeur: '~320 000',
      source: 'Ministère de l\'Intérieur',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Accueil ouvert avec intégration renforcée',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 15 },
          { type: 'depense', category: 'education', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { solidarite: 80, interventionEtat: 40 },
      },
      {
        id: 2,
        texte: 'Immigration choisie selon les besoins économiques',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 5 },
        ],
        ideologicalWeight: { solidarite: 30, liberalisme: 40 },
      },
      {
        id: 3,
        texte: 'Réduction forte de l\'immigration',
        impact: [
          { type: 'depense', category: 'regalien', direction: 'increase', magnitude: 20 },
          { type: 'depense', category: 'social', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { solidarite: -50, interventionEtat: 60 },
      },
    ],
    ordre: 6,
  },
  {
    id: 'q7-securite',
    code: 'securite_justice',
    category: 'securite',
    level: 'essentiel',
    titre: 'Sécurité et justice',
    description: 'Faut-il augmenter significativement les moyens de la police et de la justice ?',
    contexteData: {
      statistique: 'Budget du ministère de l\'Intérieur',
      valeur: '23 Md€',
      source: 'PLF',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Oui, priorité absolue à la sécurité',
        impact: [
          { type: 'depense', category: 'regalien', direction: 'increase', magnitude: 30 },
        ],
        ideologicalWeight: { interventionEtat: 60 },
      },
      {
        id: 2,
        texte: 'Augmentation modérée avec réforme',
        impact: [
          { type: 'depense', category: 'regalien', direction: 'increase', magnitude: 15 },
        ],
        ideologicalWeight: { interventionEtat: 30 },
      },
      {
        id: 3,
        texte: 'Priorité à la prévention plutôt qu\'à la répression',
        impact: [
          { type: 'depense', category: 'education', direction: 'increase', magnitude: 15 },
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { solidarite: 50, interventionEtat: 20 },
      },
    ],
    ordre: 7,
  },
  {
    id: 'q8-education',
    code: 'education_systeme',
    category: 'education',
    level: 'essentiel',
    titre: 'Système éducatif',
    description: 'Comment réformer le système éducatif français ?',
    contexteData: {
      statistique: 'Budget de l\'Éducation nationale',
      valeur: '63 Md€',
      source: 'PLF',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Plus de moyens pour l\'école publique',
        impact: [
          { type: 'depense', category: 'education', direction: 'increase', magnitude: 25 },
          { type: 'revenu', category: 'impot_revenu', direction: 'increase', magnitude: 5 },
        ],
        ideologicalWeight: { interventionEtat: 70, solidarite: 60, redistribution: 40 },
      },
      {
        id: 2,
        texte: 'Réforme avec autonomie des établissements',
        impact: [
          { type: 'depense', category: 'education', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { interventionEtat: 20, liberalisme: 30 },
      },
      {
        id: 3,
        texte: 'Encourager le privé et la concurrence',
        impact: [
          { type: 'depense', category: 'education', direction: 'decrease', magnitude: 15 },
          { type: 'revenu', category: 'impot_revenu', direction: 'decrease', magnitude: 5 },
        ],
        ideologicalWeight: { liberalisme: 70, interventionEtat: -50 },
      },
    ],
    ordre: 8,
  },
  {
    id: 'q9-travail',
    code: 'travail_droit',
    category: 'travail',
    level: 'essentiel',
    titre: 'Droit du travail',
    description: 'Faut-il assouplir le droit du travail pour favoriser l\'emploi ou le renforcer pour protéger les salariés ?',
    contexteData: {
      statistique: 'Taux de chômage',
      valeur: '7,3%',
      source: 'INSEE',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Renforcer la protection des salariés',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 15 },
        ],
        ideologicalWeight: { solidarite: 70, interventionEtat: 50, liberalisme: -40 },
      },
      {
        id: 2,
        texte: 'Maintenir l\'équilibre actuel',
        impact: [],
        ideologicalWeight: { solidarite: 20, liberalisme: 20 },
      },
      {
        id: 3,
        texte: 'Flexibiliser pour créer de l\'emploi',
        impact: [
          { type: 'depense', category: 'social', direction: 'decrease', magnitude: 10 },
          { type: 'revenu', category: 'impot_societes', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { liberalisme: 70, interventionEtat: -40 },
      },
    ],
    ordre: 9,
  },
  {
    id: 'q10-dette',
    code: 'dette_publique',
    category: 'dette',
    level: 'essentiel',
    titre: 'Dette publique',
    description: 'La réduction de la dette publique doit-elle être une priorité ?',
    contexteData: {
      statistique: 'Dette publique en % du PIB',
      valeur: '112%',
      source: 'INSEE',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Oui, réduire la dette en priorité',
        impact: [
          { type: 'depense', category: 'charge_dette', direction: 'increase', magnitude: 20 },
          { type: 'depense', category: 'social', direction: 'decrease', magnitude: 15 },
          { type: 'depense', category: 'autres', direction: 'decrease', magnitude: 15 },
        ],
        ideologicalWeight: { liberalisme: 50, interventionEtat: -30 },
      },
      {
        id: 2,
        texte: 'Stabiliser la dette sans austérité',
        impact: [
          { type: 'depense', category: 'charge_dette', direction: 'increase', magnitude: 5 },
        ],
        ideologicalWeight: { liberalisme: 20 },
      },
      {
        id: 3,
        texte: 'Investir maintenant, la dette peut attendre',
        impact: [
          { type: 'depense', category: 'ecologie', direction: 'increase', magnitude: 20 },
          { type: 'depense', category: 'education', direction: 'increase', magnitude: 15 },
        ],
        ideologicalWeight: { interventionEtat: 60, solidarite: 40, ecologie: 30 },
      },
    ],
    ordre: 10,
  },
  {
    id: 'q11-europe',
    code: 'europe_souverainete',
    category: 'europe',
    level: 'essentiel',
    titre: 'Europe et souveraineté',
    description: 'Faut-il renforcer l\'intégration européenne ou privilégier la souveraineté nationale ?',
    contexteData: {
      statistique: 'Contribution française au budget UE',
      valeur: '~27 Md€',
      source: 'Commission européenne',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Plus d\'intégration européenne',
        impact: [
          { type: 'depense', category: 'autres', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { ecologie: 20, solidarite: 30 },
      },
      {
        id: 2,
        texte: 'Statu quo avec réformes ciblées',
        impact: [],
        ideologicalWeight: {},
      },
      {
        id: 3,
        texte: 'Plus de souveraineté nationale',
        impact: [
          { type: 'depense', category: 'regalien', direction: 'increase', magnitude: 15 },
          { type: 'depense', category: 'autres', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { interventionEtat: 40 },
      },
    ],
    ordre: 11,
  },
  {
    id: 'q12-retraites',
    code: 'retraites_systeme',
    category: 'retraites',
    level: 'essentiel',
    titre: 'Système de retraites',
    description: 'Comment assurer l\'avenir du système de retraites ?',
    contexteData: {
      statistique: 'Dépenses de retraites',
      valeur: '345 Md€',
      source: 'COR',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Maintenir les droits, augmenter les cotisations',
        impact: [
          { type: 'revenu', category: 'autres_recettes', direction: 'increase', magnitude: 20 },
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 10 },
        ],
        ideologicalWeight: { solidarite: 70, redistribution: 50 },
      },
      {
        id: 2,
        texte: 'Réforme paramétrique (âge, durée)',
        impact: [
          { type: 'depense', category: 'social', direction: 'decrease', magnitude: 15 },
        ],
        ideologicalWeight: { liberalisme: 30 },
      },
      {
        id: 3,
        texte: 'Introduire une part de capitalisation',
        impact: [
          { type: 'depense', category: 'social', direction: 'decrease', magnitude: 20 },
          { type: 'revenu', category: 'autres_recettes', direction: 'decrease', magnitude: 10 },
        ],
        ideologicalWeight: { liberalisme: 70, solidarite: -40 },
      },
    ],
    ordre: 12,
  },
  {
    id: 'q13-logement',
    code: 'logement_politique',
    category: 'logement',
    level: 'essentiel',
    titre: 'Politique du logement',
    description: 'Comment résoudre la crise du logement en France ?',
    contexteData: {
      statistique: 'Nombre de mal-logés en France',
      valeur: '4 millions',
      source: 'Fondation Abbé Pierre',
      annee: 2024,
    },
    options: [
      {
        id: 1,
        texte: 'Construire plus de logements sociaux',
        impact: [
          { type: 'depense', category: 'autres', direction: 'increase', magnitude: 25 },
        ],
        ideologicalWeight: { solidarite: 70, interventionEtat: 60, redistribution: 40 },
      },
      {
        id: 2,
        texte: 'Encadrer les loyers et aider les locataires',
        impact: [
          { type: 'depense', category: 'social', direction: 'increase', magnitude: 15 },
        ],
        ideologicalWeight: { solidarite: 50, interventionEtat: 50 },
      },
      {
        id: 3,
        texte: 'Libérer le marché et réduire les normes',
        impact: [
          { type: 'depense', category: 'autres', direction: 'decrease', magnitude: 15 },
        ],
        ideologicalWeight: { liberalisme: 70, interventionEtat: -50 },
      },
    ],
    ordre: 13,
  },
]

// Export de toutes les questions
export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS_DECOUVERTE,
  ...QUESTIONS_ESSENTIELLES,
]

// Fonction pour obtenir les questions d'un niveau
export function getQuestionsByLevel(level: QuestionLevel): Question[] {
  switch (level) {
    case 'decouverte':
      return QUESTIONS_DECOUVERTE.slice(0, 5)
    case 'essentiel':
      return [...QUESTIONS_DECOUVERTE, ...QUESTIONS_ESSENTIELLES]
    case 'approfondi':
      return [...QUESTIONS_DECOUVERTE, ...QUESTIONS_ESSENTIELLES] // TODO: ajouter plus de questions
    case 'expert':
      return [...QUESTIONS_DECOUVERTE, ...QUESTIONS_ESSENTIELLES] // TODO: ajouter plus de questions
    default:
      return QUESTIONS_DECOUVERTE
  }
}
