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

export interface SubSubCategory {
  id: string
  nom: string
  description: string
  baselineValue: number
  minAdjustment: number
  maxAdjustment: number
}

export interface SubCategory {
  id: string
  nom: string
  description: string
  baselineValue: number
  minAdjustment: number
  maxAdjustment: number
  subSubCategories?: SubSubCategory[] // Niveau supplémentaire de détail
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

// Budget France 2024 - Données réelles (INSEE/Comptes publics)
// Déficit public 2024 : 168,6 Md€ soit 5,8% du PIB
// Source: https://www.insee.fr/fr/statistiques/8574492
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
        id: 'ir_tranche0',
        nom: 'Tranche 0% (non imposable)',
        description: 'Revenus jusqu\'à 11 294€ - Actuellement exonérés',
        baselineValue: 0, // Actuellement 0
        minAdjustment: 0,
        maxAdjustment: 500, // Permettre de créer un impôt
        subSubCategories: [
          {
            id: 'ir_tranche0_taux',
            nom: 'Taux d\'imposition',
            description: 'Créer un taux pour les bas revenus (0-5%)',
            baselineValue: 0,
            minAdjustment: 0,
            maxAdjustment: 500,
          },
        ],
      },
      {
        id: 'ir_tranche1',
        nom: 'Tranche 11%',
        description: 'Revenus de 11 295€ à 28 797€',
        baselineValue: 12.5,
        minAdjustment: -50,
        maxAdjustment: 100,
        subSubCategories: [
          {
            id: 'ir_tranche1_taux',
            nom: 'Modifier le taux (actuellement 11%)',
            description: 'Ajuster le taux de cette tranche',
            baselineValue: 12.5,
            minAdjustment: -50,
            maxAdjustment: 100,
          },
        ],
      },
      {
        id: 'ir_tranche2',
        nom: 'Tranche 30%',
        description: 'Revenus de 28 797€ à 82 341€',
        baselineValue: 35.2,
        minAdjustment: -30,
        maxAdjustment: 50,
        subSubCategories: [
          {
            id: 'ir_tranche2_taux',
            nom: 'Modifier le taux (actuellement 30%)',
            description: 'Ajuster le taux de cette tranche',
            baselineValue: 35.2,
            minAdjustment: -30,
            maxAdjustment: 50,
          },
        ],
      },
      {
        id: 'ir_tranche3',
        nom: 'Tranche 41%',
        description: 'Revenus de 82 341€ à 177 106€',
        baselineValue: 28.6,
        minAdjustment: -20,
        maxAdjustment: 50,
        subSubCategories: [
          {
            id: 'ir_tranche3_taux',
            nom: 'Modifier le taux (actuellement 41%)',
            description: 'Ajuster le taux de cette tranche',
            baselineValue: 28.6,
            minAdjustment: -20,
            maxAdjustment: 50,
          },
        ],
      },
      {
        id: 'ir_tranche4',
        nom: 'Tranche 45%',
        description: 'Revenus supérieurs à 177 106€',
        baselineValue: 17.5,
        minAdjustment: -20,
        maxAdjustment: 80,
        subSubCategories: [
          {
            id: 'ir_tranche4_taux',
            nom: 'Modifier le taux (actuellement 45%)',
            description: 'Ajuster le taux de cette tranche',
            baselineValue: 17.5,
            minAdjustment: -20,
            maxAdjustment: 80,
          },
          {
            id: 'ir_tranche5_creer',
            nom: 'Créer une tranche 50%+ (hauts revenus)',
            description: 'Nouvelle tranche pour revenus > 500k€',
            baselineValue: 0,
            minAdjustment: 0,
            maxAdjustment: 1000,
          },
        ],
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
        description: 'Taux réduit pour les PME < 42k€ de bénéfices',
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
        subSubCategories: [
          {
            id: 'is_eti',
            nom: 'ETI (250-5000 salariés)',
            description: 'Entreprises de taille intermédiaire',
            baselineValue: 18.5,
            minAdjustment: -30,
            maxAdjustment: 50,
          },
          {
            id: 'is_grandes',
            nom: 'Grandes entreprises (5000+ salariés)',
            description: 'Multinationales et grands groupes',
            baselineValue: 28.3,
            minAdjustment: -20,
            maxAdjustment: 60,
          },
          {
            id: 'is_superprofits',
            nom: 'Taxe superprofits',
            description: 'Contribution exceptionnelle sur profits anormaux',
            baselineValue: 10.0,
            minAdjustment: -100,
            maxAdjustment: 200,
          },
        ],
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
        description: 'Impôt sur les héritages et donations',
        baselineValue: 18.5,
        minAdjustment: -50,
        maxAdjustment: 150,
        subSubCategories: [
          {
            id: 'succession_petit',
            nom: 'Patrimoine < 100k€',
            description: 'Petits héritages (actuellement souvent exonérés)',
            baselineValue: 0.5,
            minAdjustment: -100,
            maxAdjustment: 500,
          },
          {
            id: 'succession_moyen',
            nom: 'Patrimoine 100k€ - 500k€',
            description: 'Héritages moyens (maison familiale)',
            baselineValue: 3.2,
            minAdjustment: -50,
            maxAdjustment: 150,
          },
          {
            id: 'succession_eleve',
            nom: 'Patrimoine 500k€ - 2M€',
            description: 'Héritages importants',
            baselineValue: 6.8,
            minAdjustment: -30,
            maxAdjustment: 100,
          },
          {
            id: 'succession_tres_eleve',
            nom: 'Patrimoine 2M€ - 10M€',
            description: 'Grandes fortunes',
            baselineValue: 5.2,
            minAdjustment: -20,
            maxAdjustment: 80,
          },
          {
            id: 'succession_extreme',
            nom: 'Patrimoine > 10M€',
            description: 'Très grandes fortunes',
            baselineValue: 2.8,
            minAdjustment: -20,
            maxAdjustment: 150,
          },
        ],
      },
      {
        id: 'taxes_financieres',
        nom: 'Taxes financières',
        description: 'TTF, taxes sur les transactions',
        baselineValue: 12.3,
        minAdjustment: -50,
        maxAdjustment: 200,
        subSubCategories: [
          {
            id: 'ttf_actions',
            nom: 'TTF sur actions',
            description: 'Taxe sur transactions boursières',
            baselineValue: 8.5,
            minAdjustment: -50,
            maxAdjustment: 200,
          },
          {
            id: 'ttf_derives',
            nom: 'Taxe produits dérivés',
            description: 'Options, futures, swaps',
            baselineValue: 2.3,
            minAdjustment: -50,
            maxAdjustment: 300,
          },
          {
            id: 'taxe_crypto',
            nom: 'Taxe crypto-actifs',
            description: 'Bitcoin, Ethereum et autres cryptos',
            baselineValue: 1.5,
            minAdjustment: -50,
            maxAdjustment: 500,
          },
        ],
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

// Dépenses calibrées pour refléter le déficit réel 2024 (168,6 Md€)
// Recettes: 449 Md€, Dépenses: 618 Md€, Déficit: -169 Md€ (~5,8% PIB)
export const EXPENSES: Record<ExpenseCategory, BudgetCategory> = {
  charge_dette: {
    id: 'charge_dette',
    nom: 'Charge de la Dette',
    description: 'Intérêts de la dette publique - Coût incompressible',
    baselineValue: 52.0,
    minAdjustment: 0,
    maxAdjustment: 0,
    icon: 'landmark',
    color: '#6b7280',
  },
  regalien: {
    id: 'regalien',
    nom: 'Fonctions Régaliennes',
    description: 'Défense, Sécurité intérieure, Justice, Affaires étrangères',
    baselineValue: 110.0,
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
        subSubCategories: [
          {
            id: 'defense_personnel',
            nom: 'Personnel militaire',
            description: 'Effectifs et soldes des militaires',
            baselineValue: 22.5,
            minAdjustment: -30,
            maxAdjustment: 40,
          },
          {
            id: 'defense_equipement',
            nom: 'Équipements & armement',
            description: 'Chars, avions, navires, missiles',
            baselineValue: 18.2,
            minAdjustment: -40,
            maxAdjustment: 60,
          },
          {
            id: 'defense_operations',
            nom: 'Opérations extérieures',
            description: 'OPEX et missions internationales',
            baselineValue: 6.5,
            minAdjustment: -50,
            maxAdjustment: 80,
          },
        ],
      },
      {
        id: 'securite_interieure',
        nom: 'Sécurité intérieure',
        description: 'Police, gendarmerie, sécurité civile',
        baselineValue: 15.8,
        minAdjustment: -20,
        maxAdjustment: 40,
        subSubCategories: [
          {
            id: 'police_effectifs',
            nom: 'Effectifs police/gendarmerie',
            description: 'Nombre d\'agents et rémunération',
            baselineValue: 12.3,
            minAdjustment: -20,
            maxAdjustment: 40,
          },
          {
            id: 'police_equipement',
            nom: 'Équipements sécurité',
            description: 'Véhicules, technologies, armement',
            baselineValue: 3.5,
            minAdjustment: -30,
            maxAdjustment: 60,
          },
        ],
      },
      {
        id: 'justice',
        nom: 'Justice',
        description: 'Tribunaux, prisons, aide juridictionnelle',
        baselineValue: 9.6,
        minAdjustment: -20,
        maxAdjustment: 60,
        subSubCategories: [
          {
            id: 'justice_magistrats',
            nom: 'Magistrats et greffiers',
            description: 'Effectifs et rémunération',
            baselineValue: 4.2,
            minAdjustment: -15,
            maxAdjustment: 50,
          },
          {
            id: 'justice_prisons',
            nom: 'Administration pénitentiaire',
            description: 'Prisons, réinsertion',
            baselineValue: 4.1,
            minAdjustment: -20,
            maxAdjustment: 60,
          },
          {
            id: 'justice_aide',
            nom: 'Aide juridictionnelle',
            description: 'Accès à la justice pour tous',
            baselineValue: 1.3,
            minAdjustment: -30,
            maxAdjustment: 100,
          },
        ],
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
    baselineValue: 70.0,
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
        subSubCategories: [
          {
            id: 'rsa',
            nom: 'RSA',
            description: 'Revenu de solidarité active',
            baselineValue: 11.5,
            minAdjustment: -40,
            maxAdjustment: 60,
          },
          {
            id: 'aah',
            nom: 'AAH',
            description: 'Allocation adulte handicapé',
            baselineValue: 4.2,
            minAdjustment: -20,
            maxAdjustment: 50,
          },
          {
            id: 'autres_minimas',
            nom: 'Autres aides',
            description: 'ASS, minimum vieillesse, etc.',
            baselineValue: 2.5,
            minAdjustment: -30,
            maxAdjustment: 50,
          },
        ],
      },
      {
        id: 'hebergement_logement',
        nom: 'Hébergement & logement',
        description: 'APL, hébergement d\'urgence',
        baselineValue: 15.6,
        minAdjustment: -40,
        maxAdjustment: 50,
        subSubCategories: [
          {
            id: 'apl',
            nom: 'APL & aides au logement',
            description: 'Aides personnalisées au logement',
            baselineValue: 13.2,
            minAdjustment: -40,
            maxAdjustment: 40,
          },
          {
            id: 'hebergement_urgence',
            nom: 'Hébergement d\'urgence',
            description: 'SDF, centres d\'accueil',
            baselineValue: 2.4,
            minAdjustment: -30,
            maxAdjustment: 80,
          },
        ],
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
    baselineValue: 125.0,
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
        subSubCategories: [
          {
            id: 'primaire_enseignants',
            nom: 'Effectifs enseignants',
            description: 'Nombre de professeurs des écoles (350 000)',
            baselineValue: 18.2,
            minAdjustment: -15,
            maxAdjustment: 40,
          },
          {
            id: 'primaire_salaires',
            nom: 'Salaires enseignants',
            description: 'Niveau de rémunération moyen',
            baselineValue: 0, // Inclus dans effectifs - variation
            minAdjustment: -10,
            maxAdjustment: 50,
          },
          {
            id: 'primaire_moyens',
            nom: 'Moyens pédagogiques',
            description: 'Matériel, bâtiments, cantine',
            baselineValue: 6.3,
            minAdjustment: -20,
            maxAdjustment: 50,
          },
        ],
      },
      {
        id: 'secondaire',
        nom: 'Enseignement secondaire',
        description: 'Collèges et lycées',
        baselineValue: 35.2,
        minAdjustment: -15,
        maxAdjustment: 30,
        subSubCategories: [
          {
            id: 'secondaire_enseignants',
            nom: 'Effectifs enseignants',
            description: 'Nombre de professeurs (380 000)',
            baselineValue: 26.8,
            minAdjustment: -15,
            maxAdjustment: 35,
          },
          {
            id: 'secondaire_salaires',
            nom: 'Salaires enseignants',
            description: 'Niveau de rémunération moyen',
            baselineValue: 0, // Variation sur la base
            minAdjustment: -10,
            maxAdjustment: 50,
          },
          {
            id: 'secondaire_moyens',
            nom: 'Moyens pédagogiques',
            description: 'Équipements, numérique, sorties',
            baselineValue: 8.4,
            minAdjustment: -25,
            maxAdjustment: 50,
          },
        ],
      },
      {
        id: 'superieur',
        nom: 'Enseignement supérieur',
        description: 'Universités et grandes écoles',
        baselineValue: 18.3,
        minAdjustment: -25,
        maxAdjustment: 50,
        subSubCategories: [
          {
            id: 'universites',
            nom: 'Universités publiques',
            description: 'Dotation des universités',
            baselineValue: 13.5,
            minAdjustment: -20,
            maxAdjustment: 50,
          },
          {
            id: 'grandes_ecoles',
            nom: 'Grandes écoles',
            description: 'ENS, Polytechnique, ENA...',
            baselineValue: 2.8,
            minAdjustment: -40,
            maxAdjustment: 40,
          },
          {
            id: 'bourses_etudiants',
            nom: 'Bourses étudiantes',
            description: 'Aides financières aux étudiants',
            baselineValue: 2.0,
            minAdjustment: -30,
            maxAdjustment: 100,
          },
        ],
      },
      {
        id: 'recherche',
        nom: 'Recherche',
        description: 'CNRS, ANR, recherche publique',
        baselineValue: 10.2,
        minAdjustment: -30,
        maxAdjustment: 80,
        subSubCategories: [
          {
            id: 'recherche_fondamentale',
            nom: 'Recherche fondamentale',
            description: 'CNRS et laboratoires',
            baselineValue: 6.5,
            minAdjustment: -30,
            maxAdjustment: 60,
          },
          {
            id: 'recherche_appliquee',
            nom: 'Recherche appliquée',
            description: 'Innovation et transfert technologique',
            baselineValue: 3.7,
            minAdjustment: -30,
            maxAdjustment: 100,
          },
        ],
      },
    ],
  },
  sante: {
    id: 'sante',
    nom: 'Santé',
    description: 'Santé publique et système de soins',
    baselineValue: 55.0,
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
        subSubCategories: [
          {
            id: 'hopitaux_personnel',
            nom: 'Personnel hospitalier',
            description: 'Effectifs et salaires soignants',
            baselineValue: 12.8,
            minAdjustment: -15,
            maxAdjustment: 50,
          },
          {
            id: 'hopitaux_equipement',
            nom: 'Équipements médicaux',
            description: 'Matériel, lits, technologies',
            baselineValue: 5.7,
            minAdjustment: -20,
            maxAdjustment: 60,
          },
        ],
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
    baselineValue: 60.0,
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
        subSubCategories: [
          {
            id: 'ferroviaire',
            nom: 'Ferroviaire (SNCF, TER)',
            description: 'Investissement trains et lignes',
            baselineValue: 8.5,
            minAdjustment: -30,
            maxAdjustment: 80,
          },
          {
            id: 'mobilites_douces',
            nom: 'Mobilités douces',
            description: 'Pistes cyclables, piétons',
            baselineValue: 2.1,
            minAdjustment: -50,
            maxAdjustment: 200,
          },
          {
            id: 'vehicules_electriques',
            nom: 'Aides véhicules électriques',
            description: 'Bonus écologique, bornes',
            baselineValue: 4.2,
            minAdjustment: -50,
            maxAdjustment: 100,
          },
        ],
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
    baselineValue: 146.0,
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
