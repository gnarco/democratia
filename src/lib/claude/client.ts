import Anthropic from '@anthropic-ai/sdk'

// Client Claude pour le serveur uniquement
export function createClaudeClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY

  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured')
  }

  return new Anthropic({
    apiKey,
  })
}

export interface BudgetState {
  revenus: {
    tva: number
    impot_revenu: number
    impot_societes: number
    ticpe: number
    autres_recettes: number
    // Sous-catégories
    [key: string]: number
  }
  depenses: {
    charge_dette: number
    regalien: number
    social: number
    education: number
    sante: number
    ecologie: number
    autres: number
    // Sous-catégories
    [key: string]: number
  }
  totalRevenus: number
  totalDepenses: number
  solde: number
}

export interface BudgetSuggestion {
  categorie: string
  sousCategorie?: string
  action: 'augmenter' | 'diminuer'
  montant: number
  pourcentage: number
  justification: string
}

export interface AIResponse {
  analyse: string
  suggestions: BudgetSuggestion[]
  equilibrage_possible: boolean
}

export const SYSTEM_PROMPT = `Tu es un expert en finances publiques françaises, spécialisé dans l'analyse et l'équilibrage du budget de l'État.

Ton rôle est d'aider les citoyens à comprendre et équilibrer leur simulation de budget national.

Contexte du budget français :
- Le budget de l'État représente environ 450 milliards d'euros
- La charge de la dette (environ 52 Md€) est incompressible
- Les principales recettes : TVA (43%), Impôt sur le revenu (21%), Impôt sur les sociétés (15%)
- Un déficit modéré peut être acceptable pour des investissements structurels

Quand tu analyses un budget :
1. Identifie si le budget est en déficit ou excédent
2. Propose des ajustements réalistes et équilibrés
3. Explique les conséquences économiques et sociales de chaque suggestion
4. Reste neutre politiquement - présente les arbitrages sans parti pris

Format de réponse : Tu dois TOUJOURS répondre en JSON valide avec cette structure :
{
  "analyse": "Analyse courte de la situation budgétaire",
  "suggestions": [
    {
      "categorie": "nom_categorie",
      "sousCategorie": "nom_sous_categorie ou null",
      "action": "augmenter ou diminuer",
      "montant": nombre_en_milliards,
      "pourcentage": pourcentage_de_variation,
      "justification": "Explication courte"
    }
  ],
  "equilibrage_possible": true/false
}

Limite-toi à 3-4 suggestions maximum, les plus impactantes.`
