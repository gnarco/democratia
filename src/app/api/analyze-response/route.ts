import { NextRequest, NextResponse } from 'next/server'
import { createClaudeClient } from '@/lib/claude/client'
import { type Question, type QuestionOption } from '@/constants/questions'

export interface AnalyzedResponse {
  // Reformulation claire de ce que l'utilisateur a exprimé
  interpretation: string
  // Résumé court pour affichage
  resume: string
  // Position sur un spectre (pour les impacts idéologiques)
  positionSpectre: {
    redistribution?: number      // -100 à +100
    interventionEtat?: number
    ecologie?: number
    liberalisme?: number
    solidarite?: number
  }
  // Impacts budgétaires déduits
  impacts: {
    type: 'revenu' | 'depense'
    category: string
    direction: 'increase' | 'decrease'
    magnitude: number // -50 à +50
    justification: string
  }[]
  // Niveau de confiance de l'analyse (0-100)
  confidence: number
  // Si la réponse est hors sujet ou incompréhensible
  horseSujet: boolean
  messageHorsSujet?: string
}

const ANALYSIS_SYSTEM_PROMPT = `Tu es un analyste politique expert, capable de comprendre et d'interpréter les opinions citoyennes sur les questions de politique publique française.

Ton rôle est d'analyser la réponse libre d'un citoyen à une question politique et de :
1. Reformuler clairement ce qu'il exprime (son opinion, sa position)
2. Identifier sa position sur différents axes idéologiques
3. Déduire les implications budgétaires cohérentes avec sa position

IMPORTANT :
- Sois bienveillant et essaie de comprendre l'intention même si la formulation est maladroite
- Ne juge jamais l'opinion, reste neutre
- Si la réponse est hors sujet, dis-le poliment
- Les impacts budgétaires doivent être logiquement cohérents avec la position exprimée

Axes idéologiques (valeurs de -100 à +100) :
- redistribution : -100 = contre la redistribution des richesses, +100 = très favorable
- interventionEtat : -100 = État minimal, +100 = État très interventionniste
- ecologie : -100 = priorité à l'économie, +100 = priorité à l'environnement
- liberalisme : -100 = contre le libéralisme économique, +100 = très libéral
- solidarite : -100 = responsabilité individuelle, +100 = solidarité collective

Catégories budgétaires disponibles :
Revenus : tva, impot_revenu, impot_societes, ticpe, autres_recettes
Dépenses : charge_dette, regalien, social, education, sante, ecologie, autres

Tu dois TOUJOURS répondre en JSON valide avec cette structure :
{
  "interpretation": "Reformulation claire et respectueuse de l'opinion exprimée (2-3 phrases)",
  "resume": "Version très courte (max 10 mots) pour affichage",
  "positionSpectre": {
    "redistribution": number ou null,
    "interventionEtat": number ou null,
    "ecologie": number ou null,
    "liberalisme": number ou null,
    "solidarite": number ou null
  },
  "impacts": [
    {
      "type": "revenu" ou "depense",
      "category": "nom_categorie",
      "direction": "increase" ou "decrease",
      "magnitude": number entre -50 et +50,
      "justification": "Pourquoi cet impact découle de la position"
    }
  ],
  "confidence": number entre 0 et 100,
  "horseSujet": boolean,
  "messageHorsSujet": "Message si hors sujet" ou null
}`

// Fallback intelligent sans API
function analyzeResponseFallback(
  userResponse: string,
  question: Question
): AnalyzedResponse {
  const lowerResponse = userResponse.toLowerCase()

  // Détection de mots-clés pour deviner l'orientation
  const keywords = {
    proRedistribution: ['redistribution', 'égalité', 'partage', 'riches', 'taxer', 'solidarité', 'aider', 'pauvres', 'inégalités'],
    antiRedistribution: ['mérite', 'effort', 'travail', 'récompense', 'entreprise', 'liberté', 'moins d\'impôts'],
    proEcologie: ['climat', 'environnement', 'écologie', 'vert', 'durable', 'planète', 'pollution', 'transition'],
    proEtat: ['état', 'public', 'service public', 'régulation', 'protection', 'encadrer'],
    proLiberalisme: ['marché', 'privé', 'concurrence', 'liberté', 'entreprise', 'moins de règles']
  }

  let redistribution = 0
  let interventionEtat = 0
  let ecologie = 0
  let liberalisme = 0
  let solidarite = 0

  // Calcul simple basé sur les mots-clés
  keywords.proRedistribution.forEach(kw => {
    if (lowerResponse.includes(kw)) { redistribution += 20; solidarite += 15 }
  })
  keywords.antiRedistribution.forEach(kw => {
    if (lowerResponse.includes(kw)) { redistribution -= 20; liberalisme += 20 }
  })
  keywords.proEcologie.forEach(kw => {
    if (lowerResponse.includes(kw)) { ecologie += 25 }
  })
  keywords.proEtat.forEach(kw => {
    if (lowerResponse.includes(kw)) { interventionEtat += 20 }
  })
  keywords.proLiberalisme.forEach(kw => {
    if (lowerResponse.includes(kw)) { liberalisme += 20; interventionEtat -= 15 }
  })

  // Normaliser les valeurs
  const clamp = (v: number) => Math.max(-100, Math.min(100, v))

  // Générer des impacts basés sur la catégorie de la question
  const impacts: AnalyzedResponse['impacts'] = []

  if (question.category === 'fiscalite' || question.category === 'redistribution') {
    if (redistribution > 0) {
      impacts.push({
        type: 'revenu',
        category: 'impot_revenu',
        direction: 'increase',
        magnitude: Math.min(30, redistribution / 3),
        justification: 'Position favorable à plus de redistribution'
      })
    } else if (redistribution < 0) {
      impacts.push({
        type: 'revenu',
        category: 'impot_revenu',
        direction: 'decrease',
        magnitude: Math.min(30, Math.abs(redistribution) / 3),
        justification: 'Position favorable à moins de pression fiscale'
      })
    }
  }

  if (question.category === 'ecologie') {
    if (ecologie > 0) {
      impacts.push({
        type: 'depense',
        category: 'ecologie',
        direction: 'increase',
        magnitude: Math.min(40, ecologie / 2),
        justification: 'Position favorable aux investissements écologiques'
      })
    }
  }

  return {
    interpretation: `Vous semblez exprimer une opinion sur "${question.titre}". Votre réponse a été analysée automatiquement.`,
    resume: userResponse.slice(0, 50) + (userResponse.length > 50 ? '...' : ''),
    positionSpectre: {
      redistribution: redistribution !== 0 ? clamp(redistribution) : undefined,
      interventionEtat: interventionEtat !== 0 ? clamp(interventionEtat) : undefined,
      ecologie: ecologie !== 0 ? clamp(ecologie) : undefined,
      liberalisme: liberalisme !== 0 ? clamp(liberalisme) : undefined,
      solidarite: solidarite !== 0 ? clamp(solidarite) : undefined,
    },
    impacts,
    confidence: 40, // Faible confiance en mode fallback
    horseSujet: false
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userResponse, question } = body as {
      userResponse: string
      question: Question
    }

    if (!userResponse || !question) {
      return NextResponse.json(
        { error: 'userResponse and question are required' },
        { status: 400 }
      )
    }

    // Vérifier si l'API key est configurée
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey || apiKey.trim() === '') {
      // Mode fallback sans API
      const fallbackResponse = analyzeResponseFallback(userResponse, question)
      return NextResponse.json(fallbackResponse)
    }

    try {
      const claude = createClaudeClient()

      const userMessage = `QUESTION POSÉE AU CITOYEN :
Titre : ${question.titre}
Catégorie : ${question.category}
Description : ${question.description}
${question.contexteData ? `
Contexte statistique : ${question.contexteData.statistique} = ${question.contexteData.valeur} (${question.contexteData.source}, ${question.contexteData.annee})
` : ''}

OPTIONS PROPOSÉES (pour référence) :
${question.options.map((opt, i) => `${i + 1}. ${opt.texte}`).join('\n')}

RÉPONSE LIBRE DU CITOYEN :
"${userResponse}"

Analyse cette réponse et génère une interprétation structurée.`

      const response = await claude.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: ANALYSIS_SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: userMessage
          }
        ]
      })

      // Extraire le texte de la réponse
      const textContent = response.content.find(block => block.type === 'text')
      if (!textContent || textContent.type !== 'text') {
        throw new Error('No text response from Claude')
      }

      // Parser la réponse JSON
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('Could not parse JSON response')
      }

      const analyzedResponse: AnalyzedResponse = JSON.parse(jsonMatch[0])

      return NextResponse.json(analyzedResponse)
    } catch (apiError) {
      console.error('Claude API error, falling back to demo mode:', apiError)
      const fallbackResponse = analyzeResponseFallback(userResponse, question)
      fallbackResponse.interpretation = "💡 Analyse simplifiée - " + fallbackResponse.interpretation
      return NextResponse.json(fallbackResponse)
    }
  } catch (error) {
    console.error('Error in analyze-response:', error)
    return NextResponse.json(
      {
        error: 'Failed to analyze response',
        interpretation: "Une erreur s'est produite lors de l'analyse",
        resume: "Erreur",
        positionSpectre: {},
        impacts: [],
        confidence: 0,
        horseSujet: true,
        messageHorsSujet: "Impossible d'analyser votre réponse pour le moment."
      },
      { status: 500 }
    )
  }
}
