// Types
export type RevenueCategory =
  | 'tva'
  | 'impot_revenu'
  | 'impot_societes'
  | 'ticpe'
  | 'autres_recettes'

export type ExpenseCategory =
  | 'charge_dette'
  | 'regalien'
  | 'social'
  | 'education'
  | 'sante'
  | 'ecologie'
  | 'autres'

export interface SubCategory {
  id: string
  nom: string
  description: string
  baselineValue: number
  minAdjustment: number
  maxAdjustment: number
}

export interface BudgetCategory {
  id: RevenueCategory | ExpenseCategory
  nom: string
  description: string
  baselineValue: number // En milliards EUR
  minAdjustment: number // % minimum
  maxAdjustment: number // % maximum
  icon: string
  color: string
  subCategories?: SubCategory[]
}

// Budget France 2024 (basé sur le PLF 2024)
export const REVENUES: Record<RevenueCategory, BudgetCategory> = {
  tva: {
    id: 'tva',
    nom: 'TVA',
    description: 'Taxe sur la Valeur Ajoutée - Principale recette fiscale',
    baselineValue: 195.2,
    minAdjustment: -20,
    maxAdjustment: 30,
    icon: 'receipt',
    color: '#3b82f6',
    subCategories: [
      {
        id: 'tva_normale',
        nom: 'TVA taux normal (20%)',
        description: 'Biens et services courants',
        baselineValue: 156.2,
        minAdjustment: -20,
        maxAdjustment: 25,
      },
      {
        id: 'tva_intermediaire',
        nom: 'TVA taux intermédiaire (10%)',
        description: 'Restauration, transports, travaux',
        baselineValue: 23.4,
        minAdjustment: -30,
        maxAdjustment: 50,
      },
      {
        id: 'tva_reduit',
        nom: 'TVA taux réduit (5.5%)',
        description: 'Alimentation, énergie, livres',
        baselineValue: 15.6,
        minAdjustment: -50,
        maxAdjustment: 80,
      },
    ],
  },
  impot_revenu: {
    id: 'impot_revenu',
    nom: 'Impôt sur le Revenu',
    description: 'IR - Impôt progressif sur les revenus des ménages',
    baselineValue: 93.8,
    minAdjustment: -30,
    maxAdjustment: 50,
    icon: 'user',
    color: '#8b5cf6',
    subCategories: [
      {
        id: 'ir_tranche1',
        nom: 'Tranche 11%',
        description: 'Revenus de 11 295€ à 28 797€',
        baselineValue: 12.5,
        minAdjustment: -50,
        maxAdjustment: 50,
      },
      {
        id: 'ir_tranche2',
        nom: 'Tranche 30%',
        description: 'Revenus de 28 797€ à 82 341€',
        baselineValue: 35.2,
        minAdjustment: -30,
        maxAdjustment: 40,
      },
      {
        id: 'ir_tranche3',
        nom: 'Tranche 41%',
        description: 'Revenus de 82 341€ à 177 106€',
        baselineValue: 28.6,
        minAdjustment: -20,
        maxAdjustment: 50,
      },
      {
        id: 'ir_tranche4',
        nom: 'Tranche 45%',
        description: 'Revenus supérieurs à 177 106€',
        baselineValue: 17.5,
        minAdjustment: -20,
        maxAdjustment: 80,
      },
    ],
  },
  impot_societes: {
    id: 'impot_societes',
    nom: 'Impôt sur les Sociétés',
    description: 'IS - Impôt sur les bénéfices des entreprises',
    baselineValue: 65.3,
    minAdjustment: -30,
    maxAdjustment: 50,
    icon: 'building',
    color: '#06b6d4',
    subCategories: [
      {
        id: 'is_pme',
        nom: 'IS PME (15%)',
        description: 'Taux réduit pour les PME',
        baselineValue: 8.5,
        minAdjustment: -50,
        maxAdjustment: 100,
      },
      {
        id: 'is_normal',
        nom: 'IS taux normal (25%)',
        description: 'Grandes entreprises',
        baselineValue: 56.8,
        minAdjustment: -30,
        maxAdjustment: 40,
      },
    ],
  },
  ticpe: {
    id: 'ticpe',
    nom: 'TICPE',
    description: 'Taxe Intérieure de Consommation sur les Produits Énergétiques',
    baselineValue: 17.8,
    minAdjustment: -50,
    maxAdjustment: 100,
    icon: 'fuel',
    color: '#f59e0b',
    subCategories: [
      {
        id: 'ticpe_essence',
        nom: 'Taxe essence',
        description: 'Carburant essence sans plomb',
        baselineValue: 7.2,
        minAdjustment: -30,
        maxAdjustment: 100,
      },
      {
        id: 'ticpe_diesel',
        nom: 'Taxe diesel',
        description: 'Carburant gazole',
        baselineValue: 8.9,
        minAdjustment: -30,
        maxAdjustment: 100,
      },
      {
        id: 'ticpe_fioul',
        nom: 'Taxe fioul',
        description: 'Fioul domestique et industriel',
        baselineValue: 1.7,
        minAdjustment: -50,
        maxAdjustment: 150,
      },
    ],
  },
  autres_recettes: {
    id: 'autres_recettes',
    nom: 'Autres Recettes',
    description: 'Autres impôts, taxes et recettes non fiscales',
    baselineValue: 76.9,
    minAdjustment: -20,
    maxAdjustment: 30,
    icon: 'coins',
    color: '#64748b',
    subCategories: [
      {
        id: 'droits_succession',
        nom: 'Droits de succession',
        description: 'Impôt sur les héritages',
        baselineValue: 18.5,
        minAdjustment: -30,
        maxAdjustment: 100,
      },
      {
        id: 'taxes_financieres',
        nom: 'Taxes financières',
        description: 'TTF, taxes sur les transactions',
        baselineValue: 12.3,
        minAdjustment: -50,
        maxAdjustment: 200,
      },
      {
        id: 'recettes_non_fiscales',
        nom: 'Recettes non fiscales',
        description: 'Dividendes, amendes, redevances',
        baselineValue: 46.1,
        minAdjustment: -20,
        maxAdjustment: 30,
      },
    ],
  },
}

export const EXPENSES: Record<ExpenseCategory, BudgetCategory> = {
  charge_dette: {
    id: 'charge_dette',
    nom: 'Charge de la Dette',
    description: 'Intérêts de la dette publique - Coût incompressible',
    baselineValue: 52.2,
    minAdjustment: 0, // Non modifiable
    maxAdjustment: 0, // Non modifiable
    icon: 'landmark',
    color: '#6b7280',
    // Pas de sous-catégories - incompressible
  },
  regalien: {
    id: 'regalien',
    nom: 'Fonctions Régaliennes',
    description: 'Défense, Sécurité intérieure, Justice, Affaires étrangères',
    baselineValue: 78.5,
    minAdjustment: -30,
    maxAdjustment: 50,
    icon: 'shield',
    color: '#1e40af',
    subCategories: [
      {
        id: 'defense',
        nom: 'Défense',
        description: 'Armée, équipements militaires, opérations',
        baselineValue: 47.2,
        minAdjustment: -30,
        maxAdjustment: 50,
      },
      {
        id: 'securite_interieure',
        nom: 'Sécurité intérieure',
        description: 'Police, gendarmerie, sécurité civile',
        baselineValue: 15.8,
        minAdjustment: -20,
        maxAdjustment: 40,
      },
      {
        id: 'justice',
        nom: 'Justice',
        description: 'Tribunaux, prisons, aide juridictionnelle',
        baselineValue: 9.6,
        minAdjustment: -20,
        maxAdjustment: 60,
      },
      {
        id: 'affaires_etrangeres',
        nom: 'Affaires étrangères',
        description: 'Diplomatie, consulats, aide au développement',
        baselineValue: 5.9,
        minAdjustment: -40,
        maxAdjustment: 50,
      },
    ],
  },
  social: {
    id: 'social',
    nom: 'Protection Sociale',
    description: 'Solidarité, Insertion, Égalité des chances',
    baselineValue: 45.3,
    minAdjustment: -40,
    maxAdjustment: 60,
    icon: 'heart-handshake',
    color: '#ec4899',
    subCategories: [
      {
        id: 'minimas_sociaux',
        nom: 'Minimas sociaux',
        description: 'RSA, ASS, AAH et autres aides',
        baselineValue: 18.2,
        minAdjustment: -30,
        maxAdjustment: 50,
      },
      {
        id: 'hebergement_logement',
        nom: 'Hébergement & logement',
        description: 'APL, hébergement d\'urgence',
        baselineValue: 15.6,
        minAdjustment: -40,
        maxAdjustment: 50,
      },
      {
        id: 'handicap',
        nom: 'Handicap & dépendance',
        description: 'Aides aux personnes handicapées',
        baselineValue: 7.8,
        minAdjustment: -20,
        maxAdjustment: 60,
      },
      {
        id: 'insertion',
        nom: 'Insertion professionnelle',
        description: 'Formation, accompagnement vers l\'emploi',
        baselineValue: 3.7,
        minAdjustment: -50,
        maxAdjustment: 100,
      },
    ],
  },
  education: {
    id: 'education',
    nom: 'Éducation',
    description: 'Enseignement scolaire, supérieur et Recherche',
    baselineValue: 88.2,
    minAdjustment: -20,
    maxAdjustment: 40,
    icon: 'graduation-cap',
    color: '#8b5cf6',
    subCategories: [
      {
        id: 'primaire',
        nom: 'Enseignement primaire',
        description: 'Maternelle et élémentaire',
        baselineValue: 24.5,
        minAdjustment: -15,
        maxAdjustment: 30,
      },
      {
        id: 'secondaire',
        nom: 'Enseignement secondaire',
        description: 'Collèges et lycées',
        baselineValue: 35.2,
        minAdjustment: -15,
        maxAdjustment: 30,
      },
      {
        id: 'superieur',
        nom: 'Enseignement supérieur',
        description: 'Universités et grandes écoles',
        baselineValue: 18.3,
        minAdjustment: -25,
        maxAdjustment: 50,
      },
      {
        id: 'recherche',
        nom: 'Recherche',
        description: 'CNRS, ANR, recherche publique',
        baselineValue: 10.2,
        minAdjustment: -30,
        maxAdjustment: 80,
      },
    ],
  },
  sante: {
    id: 'sante',
    nom: 'Santé',
    description: 'Santé publique et système de soins',
    baselineValue: 35.8,
    minAdjustment: -20,
    maxAdjustment: 50,
    icon: 'heart-pulse',
    color: '#ef4444',
    subCategories: [
      {
        id: 'hopitaux',
        nom: 'Hôpitaux publics',
        description: 'Financement des hôpitaux',
        baselineValue: 18.5,
        minAdjustment: -15,
        maxAdjustment: 40,
      },
      {
        id: 'prevention',
        nom: 'Prévention',
        description: 'Campagnes, vaccinations, dépistage',
        baselineValue: 4.2,
        minAdjustment: -30,
        maxAdjustment: 100,
      },
      {
        id: 'medicaments',
        nom: 'Médicaments & innovation',
        description: 'Remboursements, recherche médicale',
        baselineValue: 8.6,
        minAdjustment: -20,
        maxAdjustment: 50,
      },
      {
        id: 'sante_mentale',
        nom: 'Santé mentale',
        description: 'Psychiatrie, accompagnement psychologique',
        baselineValue: 4.5,
        minAdjustment: -20,
        maxAdjustment: 80,
      },
    ],
  },
  ecologie: {
    id: 'ecologie',
    nom: 'Transition Écologique',
    description: 'Environnement, Énergie, Transport durable',
    baselineValue: 42.1,
    minAdjustment: -30,
    maxAdjustment: 100,
    icon: 'leaf',
    color: '#22c55e',
    subCategories: [
      {
        id: 'renovation_energetique',
        nom: 'Rénovation énergétique',
        description: 'MaPrimeRénov\', isolation des bâtiments',
        baselineValue: 12.5,
        minAdjustment: -40,
        maxAdjustment: 100,
      },
      {
        id: 'transports_verts',
        nom: 'Transports verts',
        description: 'Ferroviaire, vélo, véhicules électriques',
        baselineValue: 14.8,
        minAdjustment: -30,
        maxAdjustment: 80,
      },
      {
        id: 'energies_renouvelables',
        nom: 'Énergies renouvelables',
        description: 'Solaire, éolien, hydrogène',
        baselineValue: 8.3,
        minAdjustment: -40,
        maxAdjustment: 150,
      },
      {
        id: 'biodiversite',
        nom: 'Biodiversité',
        description: 'Protection des espaces naturels, eau',
        baselineValue: 6.5,
        minAdjustment: -30,
        maxAdjustment: 100,
      },
    ],
  },
  autres: {
    id: 'autres',
    nom: 'Autres Dépenses',
    description: 'Culture, Sport, Économie, Agriculture, Outre-mer...',
    baselineValue: 106.9,
    minAdjustment: -30,
    maxAdjustment: 30,
    icon: 'layers',
    color: '#64748b',
    subCategories: [
      {
        id: 'culture',
        nom: 'Culture',
        description: 'Musées, spectacles, patrimoine',
        baselineValue: 12.8,
        minAdjustment: -50,
        maxAdjustment: 50,
      },
      {
        id: 'sport',
        nom: 'Sport',
        description: 'Équipements, fédérations, JO',
        baselineValue: 5.2,
        minAdjustment: -50,
        maxAdjustment: 100,
      },
      {
        id: 'agriculture',
        nom: 'Agriculture',
        description: 'Aides aux agriculteurs, PAC',
        baselineValue: 22.4,
        minAdjustment: -30,
        maxAdjustment: 40,
      },
      {
        id: 'economie',
        nom: 'Économie & industrie',
        description: 'Aides aux entreprises, commerce',
        baselineValue: 35.6,
        minAdjustment: -40,
        maxAdjustment: 40,
      },
      {
        id: 'outre_mer',
        nom: 'Outre-mer',
        description: 'Dotations territoires ultra-marins',
        baselineValue: 14.2,
        minAdjustment: -20,
        maxAdjustment: 40,
      },
      {
        id: 'administration',
        nom: 'Administration générale',
        description: 'Fonctionnement de l\'État',
        baselineValue: 16.7,
        minAdjustment: -30,
        maxAdjustment: 20,
      },
    ],
  },
}

// Totaux de référence
export const BASELINE_TOTALS = {
  revenus: Object.values(REVENUES).reduce((sum, r) => sum + r.baselineValue, 0),
  depenses: Object.values(EXPENSES).reduce((sum, e) => sum + e.baselineValue, 0),
}

// Format d'affichage
export const formatMiliardsEuros = (value: number): string => {
  return `${value.toFixed(1)} Md€`
}

export const formatPercentage = (value: number): string => {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`
}
