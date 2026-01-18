export interface ConceptDefinition {
  terme: string
  definition: string
  exemple?: string
}

export interface FundamentalValue {
  id: number
  code: string
  titre: string
  description: string
  ordre: number
  visible: boolean // Permet de masquer certaines valeurs temporairement
  // Contenu pédagogique enrichi
  conceptsCles: ConceptDefinition[]
  explicationApprofondie: string
  pourquoiImportant: string
  exemplesConcrets: string[]
  sourceReference?: {
    titre: string
    url?: string
  }
}

export const FUNDAMENTAL_VALUES: FundamentalValue[] = [
  {
    id: 1,
    code: 'democratie',
    titre: 'Principes démocratiques',
    description: 'Respecter les [principes] de la [démocratie] ([participation], [liberté], [égalité], [droits fondamentaux]) et de l\'application de la [loi].',
    ordre: 1,
    visible: true,
    conceptsCles: [
      {
        terme: 'principes',
        definition: 'Règles fondamentales qui servent de base à un système de pensée ou d\'organisation. Ce sont les fondations sur lesquelles tout le reste est construit.',
        exemple: 'Le principe d\'égalité signifie que tous les citoyens ont les mêmes droits, peu importe leur origine.'
      },
      {
        terme: 'démocratie',
        definition: 'Système politique où le pouvoir appartient au peuple, qui l\'exerce soit directement, soit par l\'intermédiaire de représentants élus.',
        exemple: 'Le vote aux élections présidentielles permet à chaque citoyen de participer au choix du chef de l\'État.'
      },
      {
        terme: 'participation',
        definition: 'L\'implication active des citoyens dans la vie politique : voter, s\'informer, débattre, proposer des idées.',
        exemple: 'Participer à une consultation citoyenne sur un projet local.'
      },
      {
        terme: 'liberté',
        definition: 'Droit fondamental de penser, s\'exprimer et agir selon sa volonté, dans les limites fixées par la loi pour protéger les libertés d\'autrui.',
        exemple: 'La liberté d\'expression permet de critiquer le gouvernement sans risquer d\'être arrêté.'
      },
      {
        terme: 'égalité',
        definition: 'Principe selon lequel tous les êtres humains ont les mêmes droits et la même dignité, sans distinction de naissance, d\'origine ou de fortune.',
        exemple: 'Un fils d\'ouvrier a le même droit de vote qu\'un fils de ministre.'
      },
      {
        terme: 'droits fondamentaux',
        definition: 'Ensemble des droits essentiels reconnus à tout être humain : vie, liberté, sûreté, propriété, expression, etc. Ils sont protégés par la Constitution.',
        exemple: 'Le droit à un procès équitable est un droit fondamental.'
      },
      {
        terme: 'loi',
        definition: 'Règle écrite, votée par le Parlement, qui s\'applique à tous de manière égale. Personne n\'est au-dessus de la loi.',
        exemple: 'Le Code de la route s\'applique à tous les usagers, qu\'ils soient citoyens ordinaires ou élus.'
      }
    ],
    explicationApprofondie: 'La démocratie n\'est pas seulement un système de vote : c\'est un ensemble de principes qui garantissent que chaque citoyen a une voix égale dans les décisions collectives. Elle repose sur la séparation des pouvoirs (exécutif, législatif, judiciaire) pour éviter les abus, et sur des droits fondamentaux (liberté d\'expression, de réunion, de conscience) qui protègent chacun.',
    pourquoiImportant: 'Sans respect des principes démocratiques, les décisions seraient imposées par une minorité sans consultation. La démocratie garantit que les citoyens peuvent influencer pacifiquement les politiques qui les concernent.',
    exemplesConcrets: [
      'Le droit de vote permet de choisir ses représentants',
      'La liberté de la presse permet de s\'informer et de contrôler le pouvoir',
      'Le droit de manifester permet d\'exprimer son désaccord pacifiquement'
    ],
    sourceReference: {
      titre: 'Constitution de la Ve République, Article 2',
      url: 'https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur'
    }
  },
  {
    id: 2,
    code: 'republique',
    titre: 'Valeurs républicaines',
    description: 'Reconnaître les [valeurs] de la [République] Française ([laïque], [indivisible] et [représentative]), exiger son [respect], son [exemplarité] et l\'[efficience] de ses [représentants].',
    ordre: 2,
    visible: true,
    conceptsCles: [
      {
        terme: 'valeurs',
        definition: 'Idéaux moraux et principes partagés qui guident les comportements et les choix d\'une société.',
        exemple: 'La fraternité est une valeur qui nous pousse à aider les plus vulnérables.'
      },
      {
        terme: 'République',
        definition: 'Forme de gouvernement où le pouvoir n\'est pas héréditaire mais exercé par des représentants élus par le peuple.',
        exemple: 'En France, le Président est élu par les citoyens, contrairement à une monarchie où le roi hérite du trône.'
      },
      {
        terme: 'laïque',
        definition: 'Principe de séparation entre l\'État et les religions. L\'État ne favorise aucune religion et garantit la liberté de croyance de chacun.',
        exemple: 'Les fonctionnaires ne peuvent pas afficher de signes religieux dans l\'exercice de leurs fonctions, mais chaque citoyen est libre de pratiquer sa religion.'
      },
      {
        terme: 'indivisible',
        definition: 'Le territoire et le peuple français forment un ensemble uni. La loi s\'applique de la même manière partout en France.',
        exemple: 'Un habitant de Marseille a les mêmes droits fondamentaux qu\'un habitant de Lille.'
      },
      {
        terme: 'représentative',
        definition: 'Les citoyens élisent des représentants (députés, sénateurs, maires...) qui prennent les décisions politiques en leur nom.',
        exemple: 'Les députés votent les lois au nom des citoyens de leur circonscription.'
      },
      {
        terme: 'respect',
        definition: 'Considération due aux personnes, aux institutions et aux règles qui organisent la vie en société.',
        exemple: 'Respecter la loi même quand on n\'est pas d\'accord, tout en ayant le droit de militer pour la changer.'
      },
      {
        terme: 'exemplarité',
        definition: 'Obligation pour les représentants publics d\'avoir un comportement irréprochable, digne de servir de modèle.',
        exemple: 'Un ministre ne devrait pas frauder le fisc s\'il demande aux citoyens de payer leurs impôts.'
      },
      {
        terme: 'efficience',
        definition: 'Capacité à atteindre les objectifs fixés en utilisant au mieux les ressources disponibles, sans gaspillage.',
        exemple: 'Une administration efficiente traite les dossiers rapidement sans multiplier les formulaires inutiles.'
      },
      {
        terme: 'représentants',
        definition: 'Personnes élues ou nommées pour agir au nom des citoyens : députés, sénateurs, maires, conseillers...',
        exemple: 'Votre député vous représente à l\'Assemblée nationale et peut être contacté pour porter vos préoccupations.'
      }
    ],
    explicationApprofondie: 'La République française repose sur la devise « Liberté, Égalité, Fraternité ». La laïcité, inscrite dans la loi de 1905, garantit que l\'État reste neutre vis-à-vis des religions tout en protégeant la liberté de conscience. L\'indivisibilité signifie que la France est une nation unie, sans distinctions juridiques entre régions ou communautés.',
    pourquoiImportant: 'Ces valeurs assurent l\'égalité de traitement de tous les citoyens, indépendamment de leur origine, religion ou lieu de résidence. Elles sont le socle du vivre-ensemble à la française.',
    exemplesConcrets: [
      'L\'école publique est gratuite et laïque pour tous les enfants',
      'Les mêmes concours de la fonction publique sont accessibles à tous',
      'La justice est rendue au nom du peuple français, de manière égale'
    ],
    sourceReference: {
      titre: 'Constitution de 1958, Article 1er',
      url: 'https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur'
    }
  },
  {
    id: 3,
    code: 'droits_humains',
    titre: 'Droits de l\'Homme et de la Femme',
    description: 'Reconnaître la [Déclaration des Droits de l\'Homme] et de la [Femme] comme [fondement] de notre [société].',
    ordre: 3,
    visible: true,
    conceptsCles: [
      {
        terme: 'Déclaration des Droits de l\'Homme',
        definition: 'Texte fondateur adopté en 1789 qui proclame les droits naturels et imprescriptibles de l\'être humain : liberté, propriété, sûreté, résistance à l\'oppression.',
        exemple: 'L\'article 1er proclame : « Les hommes naissent et demeurent libres et égaux en droits ».'
      },
      {
        terme: 'Femme',
        definition: 'L\'inclusion explicite des femmes rappelle que les droits humains s\'appliquent à tous, sans distinction de genre, corrigeant l\'oubli historique de 1789.',
        exemple: 'Le droit de vote des femmes, obtenu en 1944, a concrétisé l\'égalité politique entre hommes et femmes.'
      },
      {
        terme: 'fondement',
        definition: 'Base essentielle sur laquelle repose tout un système. Les droits humains sont le socle de notre organisation politique et juridique.',
        exemple: 'Toutes les lois françaises doivent être compatibles avec les droits fondamentaux, sinon elles peuvent être annulées.'
      },
      {
        terme: 'société',
        definition: 'Ensemble des personnes vivant ensemble et partageant des règles communes, une culture, des institutions.',
        exemple: 'Notre société française est organisée autour de valeurs démocratiques et républicaines.'
      },
      {
        terme: 'droits naturels',
        definition: 'Droits considérés comme inhérents à tout être humain dès sa naissance, indépendamment de toute loi écrite.',
        exemple: 'Le droit à la vie est un droit naturel : il existe avant même d\'être inscrit dans une loi.'
      },
      {
        terme: 'imprescriptibles',
        definition: 'Qui ne peuvent pas être supprimés ou limités dans le temps. Ces droits ne peuvent jamais être retirés.',
        exemple: 'Même un criminel condamné conserve sa dignité humaine et des droits fondamentaux.'
      }
    ],
    explicationApprofondie: 'La Déclaration des Droits de l\'Homme et du Citoyen de 1789 est un texte révolutionnaire qui a inspiré de nombreuses constitutions dans le monde. Elle affirme que les droits ne sont pas accordés par l\'État mais qu\'ils sont inhérents à la nature humaine. Aujourd\'hui, elle est complétée par la Déclaration Universelle des Droits de l\'Homme de 1948 adoptée par l\'ONU.',
    pourquoiImportant: 'Ces droits constituent un bouclier contre l\'arbitraire du pouvoir. Ils garantissent que chaque individu est protégé, quelle que soit sa situation sociale ou politique.',
    exemplesConcrets: [
      'Nul ne peut être arrêté arbitrairement sans motif légal',
      'Chacun peut exprimer librement ses opinions',
      'La propriété est un droit inviolable et sacré',
      'Présomption d\'innocence : on est innocent jusqu\'à preuve du contraire'
    ],
    sourceReference: {
      titre: 'Déclaration des Droits de l\'Homme et du Citoyen de 1789',
      url: 'https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/declaration-des-droits-de-l-homme-et-du-citoyen-de-1789'
    }
  },
  {
    id: 4,
    code: 'budget_equilibre',
    titre: 'Budget équilibré',
    description: 'Accepter le [principe] obligatoire d\'un [budget] [équilibré] (hors [investissements] [structurels]).',
    ordre: 4,
    visible: true,
    conceptsCles: [
      {
        terme: 'principe',
        definition: 'Règle fondamentale qui guide les décisions et les actions. Un principe budgétaire oriente la manière de gérer l\'argent public.',
        exemple: 'Le principe d\'équilibre budgétaire nous oblige à réfléchir aux conséquences de chaque dépense.'
      },
      {
        terme: 'budget',
        definition: 'Document qui prévoit l\'ensemble des recettes (impôts, taxes) et des dépenses (services publics, aides) de l\'État pour une année.',
        exemple: 'Le budget de la France représente environ 450 milliards d\'euros par an.'
      },
      {
        terme: 'équilibré',
        definition: 'Un budget est équilibré quand les dépenses ne dépassent pas les recettes. Cela évite d\'accumuler des dettes.',
        exemple: 'Si l\'État perçoit 300 milliards d\'impôts, il ne devrait pas dépenser plus de 300 milliards en fonctionnement.'
      },
      {
        terme: 'investissements',
        definition: 'Dépenses destinées à créer de la valeur sur le long terme, qui bénéficieront aux générations futures.',
        exemple: 'Construire un hôpital est un investissement car il servira pendant des décennies.'
      },
      {
        terme: 'structurels',
        definition: 'Qui concerne les structures fondamentales de l\'économie et de la société : infrastructures, éducation, recherche.',
        exemple: 'Les lignes de TGV sont des investissements structurels qui transforment durablement le territoire.'
      },
      {
        terme: 'déficit',
        definition: 'Situation où les dépenses dépassent les recettes. Un déficit répété accumule une dette que les générations futures devront rembourser.',
        exemple: 'Un déficit de 100 milliards par an pendant 10 ans crée une dette de 1000 milliards.'
      },
      {
        terme: 'dette',
        definition: 'Somme d\'argent que l\'État a empruntée et qu\'il doit rembourser avec des intérêts. La dette française dépasse 3000 milliards d\'euros.',
        exemple: 'Chaque année, l\'État paie environ 50 milliards d\'euros juste pour les intérêts de la dette.'
      }
    ],
    explicationApprofondie: 'Un budget équilibré signifie que l\'État vit selon ses moyens pour les dépenses courantes (salaires des fonctionnaires, aides sociales, fonctionnement). L\'emprunt reste possible pour les investissements qui créent de la valeur future (écoles, hôpitaux, infrastructures). Cette distinction est cruciale : emprunter pour investir peut être sage, emprunter pour des dépenses courantes crée une spirale d\'endettement.',
    pourquoiImportant: 'Un État surendetté perd sa souveraineté : il dépend de ses créanciers et doit consacrer une part croissante de son budget au remboursement plutôt qu\'aux services publics. L\'équilibre budgétaire est une question d\'équité intergénérationnelle.',
    exemplesConcrets: [
      'La charge de la dette (intérêts) représente ~50 milliards € par an, autant que le budget de l\'Éducation nationale',
      'Un ménage qui emprunte chaque mois pour payer ses courses finit par ne plus pouvoir rembourser',
      'Les pays surendettés doivent parfois accepter des conditions strictes de leurs créanciers (austérité imposée)'
    ]
  },
  {
    id: 5,
    code: 'environnement',
    titre: 'Responsabilité environnementale',
    description: 'Reconnaître la [pression] [humaine] sur l\'[environnement] et la [nécessité] d\'[agir].',
    ordre: 5,
    visible: true,
    conceptsCles: [
      {
        terme: 'pression',
        definition: 'Force ou contrainte exercée sur quelque chose. La pression humaine désigne l\'ensemble des impacts de nos activités sur la planète.',
        exemple: 'La surpêche exerce une pression sur les stocks de poissons qui n\'arrivent plus à se renouveler.'
      },
      {
        terme: 'humaine',
        definition: 'Qui provient des activités des êtres humains, par opposition aux phénomènes naturels.',
        exemple: 'Le réchauffement climatique actuel est d\'origine humaine, causé par nos émissions de CO2.'
      },
      {
        terme: 'environnement',
        definition: 'L\'ensemble des éléments naturels qui nous entourent : air, eau, sols, climat, biodiversité. C\'est le système qui permet la vie sur Terre.',
        exemple: 'La qualité de l\'air que nous respirons fait partie de notre environnement.'
      },
      {
        terme: 'nécessité',
        definition: 'Caractère de ce qui est absolument indispensable, de ce qu\'on ne peut pas éviter.',
        exemple: 'Face à l\'urgence climatique, agir n\'est plus un choix mais une nécessité.'
      },
      {
        terme: 'agir',
        definition: 'Prendre des mesures concrètes pour changer une situation. En matière environnementale, cela implique de modifier nos comportements et nos politiques.',
        exemple: 'Agir pour le climat peut signifier développer les transports en commun ou isoler les bâtiments.'
      },
      {
        terme: 'changement climatique',
        definition: 'Modification durable du climat terrestre, principalement causée par les émissions de gaz à effet de serre liées aux activités humaines.',
        exemple: 'La température moyenne mondiale a augmenté de 1,1°C depuis l\'ère préindustrielle.'
      },
      {
        terme: 'biodiversité',
        definition: 'La diversité du vivant : toutes les espèces animales, végétales et les écosystèmes qui permettent la vie sur Terre.',
        exemple: '70% des populations d\'animaux sauvages ont disparu depuis 1970.'
      }
    ],
    explicationApprofondie: 'Le consensus scientifique est clair : les activités humaines modifient profondément notre environnement. Le GIEC (Groupe d\'experts intergouvernemental sur l\'évolution du climat) documente ces changements depuis 1988. Reconnaître cette réalité n\'implique pas d\'adhérer à une politique particulière, mais d\'accepter les faits scientifiques comme base de discussion.',
    pourquoiImportant: 'Les enjeux environnementaux impactent directement notre qualité de vie et celle des générations futures : santé publique, sécurité alimentaire, catastrophes naturelles, migrations climatiques. Ignorer ces défis rend impossible toute planification budgétaire réaliste.',
    exemplesConcrets: [
      'Les canicules sont plus fréquentes et plus intenses qu\'il y a 50 ans',
      'La biodiversité décline : 70% des populations d\'animaux sauvages ont disparu depuis 1970',
      'Le coût des catastrophes naturelles augmente chaque année',
      'La transition énergétique est aussi une opportunité économique (emplois verts)'
    ],
    sourceReference: {
      titre: 'Rapports du GIEC',
      url: 'https://www.ipcc.ch/languages-2/francais/'
    }
  },
  {
    id: 6,
    code: 'europe',
    titre: 'Construction européenne',
    description: 'Reconnaître la [participation] de la [France] dans la [construction européenne].',
    ordre: 6,
    visible: true,
    conceptsCles: [
      {
        terme: 'participation',
        definition: 'Le fait de prendre part activement à quelque chose. La France est membre fondateur et acteur majeur de l\'Union européenne.',
        exemple: 'La France participe aux décisions européennes via ses députés au Parlement européen et ses ministres au Conseil de l\'UE.'
      },
      {
        terme: 'France',
        definition: 'Notre pays, République membre de l\'Union européenne depuis sa création, sixième économie mondiale.',
        exemple: 'La France est l\'un des six pays fondateurs de la construction européenne en 1951.'
      },
      {
        terme: 'construction européenne',
        definition: 'Processus historique d\'intégration politique et économique des pays européens, initié après 1945 pour garantir la paix et la prospérité du continent.',
        exemple: 'La CECA (1951), ancêtre de l\'UE, liait les industries du charbon et de l\'acier de la France et de l\'Allemagne pour rendre la guerre matériellement impossible.'
      },
      {
        terme: 'Union européenne',
        definition: 'Organisation politique et économique de 27 pays européens partageant des institutions communes, un marché unique et, pour certains, une monnaie commune (l\'euro).',
        exemple: 'Un citoyen français peut vivre, travailler et étudier librement dans n\'importe quel pays de l\'UE.'
      },
      {
        terme: 'souveraineté',
        definition: 'Pouvoir suprême d\'un État de décider de ses propres affaires. Dans l\'UE, certaines compétences sont partagées entre États membres.',
        exemple: 'La politique commerciale est européenne (l\'UE négocie les traités), mais la politique fiscale reste nationale.'
      }
    ],
    explicationApprofondie: 'La France est l\'un des six pays fondateurs de la construction européenne. Cette aventure, née des ruines de la Seconde Guerre mondiale, a permis 80 ans de paix sur le continent. Reconnaître cette participation ne signifie pas approuver toutes les politiques européennes, mais accepter que la France fait partie d\'un ensemble plus large qui influence ses choix budgétaires.',
    pourquoiImportant: 'De nombreuses décisions budgétaires sont liées à nos engagements européens : contribution au budget de l\'UE, respect des critères de Maastricht, politique agricole commune. Comprendre le cadre européen est indispensable pour débattre du budget national.',
    exemplesConcrets: [
      'La France contribue environ 21 milliards € au budget de l\'UE et en reçoit environ 14 milliards € (PAC, fonds structurels)',
      'L\'euro permet de voyager et commercer sans changer de monnaie',
      'Le programme Erasmus a permis à 10 millions d\'étudiants d\'étudier à l\'étranger',
      'Le plan de relance européen post-Covid a mobilisé 750 milliards €'
    ],
    sourceReference: {
      titre: 'Portail officiel de l\'Union européenne',
      url: 'https://european-union.europa.eu/index_fr'
    }
  },
  {
    id: 7,
    code: 'travail',
    titre: 'Valeur du travail',
    description: 'Reconnaître le [travail] comme [valeur] fondamentale de vie et de constitution personnelle, de [richesse] et de [retraite].',
    ordre: 7,
    visible: false, // Masquée temporairement
    conceptsCles: [
      {
        terme: 'travail',
        definition: 'Activité humaine contribuant à la production de biens ou services, source de revenus, d\'épanouissement personnel et de lien social.',
        exemple: 'Le travail permet de gagner sa vie mais aussi de se sentir utile à la société et de tisser des liens avec ses collègues.'
      },
      {
        terme: 'valeur',
        definition: 'Ce qui est considéré comme important, estimable, digne d\'intérêt dans une société.',
        exemple: 'Le travail est une valeur car il structure la vie individuelle et collective.'
      },
      {
        terme: 'richesse',
        definition: 'Ensemble des biens et ressources produites par une société. Le travail est la principale source de création de richesse.',
        exemple: 'Le PIB mesure la richesse produite chaque année par un pays.'
      },
      {
        terme: 'retraite',
        definition: 'Système de solidarité où les actifs d\'aujourd\'hui financent les pensions des retraités d\'aujourd\'hui, avec la promesse que les actifs de demain financeront leur propre retraite.',
        exemple: 'Le système par répartition repose sur la solidarité entre générations : les jeunes paient pour les aînés.'
      },
      {
        terme: 'cotisations',
        definition: 'Prélèvements sur les salaires qui financent la protection sociale : assurance maladie, chômage, retraite, allocations familiales.',
        exemple: 'Sur 100€ de salaire brut, environ 23€ vont aux cotisations salariales et 45€ aux cotisations patronales.'
      }
    ],
    explicationApprofondie: 'Le travail occupe une place centrale dans le modèle social français. Il est à la fois source de revenus individuels et de financement collectif (via les cotisations). Le Préambule de la Constitution de 1946 proclame le droit au travail et le devoir de travailler. Cette valeur n\'implique pas une vision particulière du marché du travail, mais reconnaît son rôle structurant dans la société.',
    pourquoiImportant: 'Le travail finance notre modèle social : retraites, santé, chômage, famille. Comprendre ce lien est essentiel pour débattre des choix budgétaires : réduire les cotisations réduit la protection sociale, augmenter le travail augmente les ressources collectives.',
    exemplesConcrets: [
      'Les cotisations représentent environ 500 milliards € par an, plus que les impôts directs',
      'Le taux de chômage influence directement l\'équilibre des comptes sociaux',
      'L\'allongement de la durée de vie pose la question du financement des retraites',
      'Le travail non déclaré prive la collectivité de ressources'
    ],
    sourceReference: {
      titre: 'Préambule de la Constitution de 1946',
      url: 'https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/preambule-de-la-constitution-du-27-octobre-1946'
    }
  },
]

// Valeurs visibles uniquement
export const VISIBLE_VALUES = FUNDAMENTAL_VALUES.filter(v => v.visible)

// Fonction utilitaire pour extraire les termes entre crochets d'une description
export function extractHighlightedTerms(description: string): string[] {
  const matches = description.match(/\[([^\]]+)\]/g)
  return matches ? matches.map(m => m.slice(1, -1)) : []
}

// Fonction pour obtenir la définition d'un terme
export function getConceptDefinition(value: FundamentalValue, terme: string): ConceptDefinition | undefined {
  return value.conceptsCles.find(c => c.terme.toLowerCase() === terme.toLowerCase())
}
