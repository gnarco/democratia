import { ExpenseCategory, RevenueCategory } from './budget'

export type QuestionCategory =
  | 'redistribution'
  | 'fiscalite'
  | 'role_etat'
  | 'ecologie'
  | 'protection_sociale'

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

// Export de toutes les questions
export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS_DECOUVERTE,
  // TODO: Ajouter les questions des autres niveaux
]

// Fonction pour obtenir les questions d'un niveau
export function getQuestionsByLevel(level: QuestionLevel): Question[] {
  // Pour le MVP, on utilise les questions découverte pour tous les niveaux
  // avec répétition pour simuler les différentes longueurs
  const baseQuestions = QUESTIONS_DECOUVERTE

  switch (level) {
    case 'decouverte':
      return baseQuestions.slice(0, 5)
    case 'essentiel':
      return baseQuestions // TODO: ajouter plus de questions
    case 'approfondi':
      return baseQuestions // TODO: ajouter plus de questions
    case 'expert':
      return baseQuestions // TODO: ajouter plus de questions
    default:
      return baseQuestions
  }
}
