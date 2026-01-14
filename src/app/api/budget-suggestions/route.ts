import { NextRequest, NextResponse } from 'next/server'
import { createClaudeClient, SYSTEM_PROMPT, type BudgetState, type AIResponse, type BudgetSuggestion } from '@/lib/claude/client'

// Mode démo intelligent - génère des suggestions basées sur des règles
function generateDemoSuggestions(budgetState: BudgetState): AIResponse {
  const { totalRevenus, totalDepenses, solde } = budgetState
  const suggestions: BudgetSuggestion[] = []

  const isDeficit = solde < 0
  const deficitAmount = Math.abs(solde)

  // Analyse du budget
  let analyse = ''

  if (Math.abs(solde) < 0.5) {
    analyse = "Votre budget est équilibré. Vous avez réussi à trouver un équilibre entre recettes et dépenses. Vous pouvez encore optimiser l'allocation selon vos priorités."
  } else if (isDeficit) {
    analyse = `Votre budget présente un déficit de ${deficitAmount.toFixed(1)} Md€. Pour atteindre l'équilibre, vous devez soit augmenter les recettes, soit réduire les dépenses, soit combiner les deux approches.`
  } else {
    analyse = `Votre budget dégage un excédent de ${solde.toFixed(1)} Md€. Vous pouvez soit conserver cette marge de sécurité, soit investir davantage dans certains secteurs, soit réduire la pression fiscale.`
  }

  if (isDeficit) {
    // Suggestions pour réduire le déficit
    const targetReduction = deficitAmount

    // 1. Suggérer d'augmenter les recettes (TVA ou IR)
    if (budgetState.revenus.tva < 220) {
      const increase = Math.min(10, Math.ceil((targetReduction * 0.3 / 195) * 100))
      suggestions.push({
        categorie: 'tva',
        action: 'augmenter',
        montant: (195 * increase / 100),
        pourcentage: increase,
        justification: "La TVA est l'impôt le plus large et le moins distorsif économiquement. Une légère hausse permet de collecter des recettes importantes."
      })
    }

    // 2. Suggérer de réduire les dépenses "autres"
    if (budgetState.depenses.autres > 90) {
      const reduction = Math.min(15, Math.ceil((targetReduction * 0.3 / 107) * 100))
      suggestions.push({
        categorie: 'autres',
        action: 'diminuer',
        montant: (107 * reduction / 100),
        pourcentage: reduction,
        justification: "Les dépenses diverses offrent des marges d'optimisation via la rationalisation administrative et la suppression des doublons."
      })
    }

    // 3. Suggérer d'augmenter l'IS sur les grandes entreprises
    if (budgetState.revenus.impot_societes < 80) {
      const increase = Math.min(15, Math.ceil((targetReduction * 0.2 / 65) * 100))
      suggestions.push({
        categorie: 'impot_societes',
        action: 'augmenter',
        montant: (65 * increase / 100),
        pourcentage: increase,
        justification: "L'impôt sur les sociétés peut être augmenté modérément tout en restant compétitif au niveau européen."
      })
    }

    // 4. Si gros déficit, suggérer de réduire l'écologie ou le social
    if (deficitAmount > 30) {
      if (budgetState.depenses.ecologie > 35) {
        suggestions.push({
          categorie: 'ecologie',
          action: 'diminuer',
          montant: 5,
          pourcentage: -12,
          justification: "Les investissements écologiques peuvent être étalés dans le temps pour réduire la pression budgétaire immédiate."
        })
      }
    }
  } else if (solde > 5) {
    // Suggestions pour utiliser l'excédent

    // 1. Investir dans l'écologie
    suggestions.push({
      categorie: 'ecologie',
      action: 'augmenter',
      montant: Math.min(solde * 0.4, 15),
      pourcentage: Math.min(30, Math.ceil((solde * 0.4 / 42) * 100)),
      justification: "Investir dans la transition écologique génère des économies futures (énergie, santé) et prépare l'économie de demain."
    })

    // 2. Renforcer l'éducation
    suggestions.push({
      categorie: 'education',
      action: 'augmenter',
      montant: Math.min(solde * 0.3, 10),
      pourcentage: Math.min(15, Math.ceil((solde * 0.3 / 88) * 100)),
      justification: "L'éducation est le meilleur investissement à long terme pour la compétitivité et la cohésion sociale."
    })

    // 3. Ou baisser les impôts
    suggestions.push({
      categorie: 'impot_revenu',
      action: 'diminuer',
      montant: Math.min(solde * 0.3, 8),
      pourcentage: -Math.min(10, Math.ceil((solde * 0.3 / 94) * 100)),
      justification: "Réduire l'impôt sur le revenu augmente le pouvoir d'achat et stimule la consommation."
    })
  }

  // Limiter à 4 suggestions max
  const finalSuggestions = suggestions.slice(0, 4)

  return {
    analyse,
    suggestions: finalSuggestions,
    equilibrage_possible: deficitAmount < 100
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const budgetState: BudgetState = body.budgetState

    if (!budgetState) {
      return NextResponse.json(
        { error: 'Budget state is required' },
        { status: 400 }
      )
    }

    // Vérifier si l'API key est configurée et valide
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey || apiKey.trim() === '') {
      // Mode démo sans API key
      const demoResponse = generateDemoSuggestions(budgetState)
      return NextResponse.json(demoResponse)
    }

    try {
      const claude = createClaudeClient()

      const userMessage = `Voici l'état actuel de ma simulation de budget :

REVENUS (Total: ${budgetState.totalRevenus.toFixed(1)} Md€):
${Object.entries(budgetState.revenus)
  .map(([key, value]) => `- ${key}: ${value.toFixed(1)} Md€`)
  .join('\n')}

DÉPENSES (Total: ${budgetState.totalDepenses.toFixed(1)} Md€):
${Object.entries(budgetState.depenses)
  .map(([key, value]) => `- ${key}: ${value.toFixed(1)} Md€`)
  .join('\n')}

SOLDE: ${budgetState.solde.toFixed(1)} Md€ (${budgetState.solde >= 0 ? 'excédent' : 'déficit'})

Analyse ce budget et propose des ajustements pour ${budgetState.solde < 0 ? "réduire le déficit" : "optimiser l'allocation"}.`

      const response = await claude.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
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

      const aiResponse: AIResponse = JSON.parse(jsonMatch[0])

      return NextResponse.json(aiResponse)
    } catch (apiError) {
      // Si l'API échoue (crédits, etc.), utiliser le mode démo
      console.error('Claude API error, falling back to demo mode:', apiError)
      const demoResponse = generateDemoSuggestions(budgetState)
      demoResponse.analyse = "💡 Mode démo actif - " + demoResponse.analyse
      return NextResponse.json(demoResponse)
    }
  } catch (error) {
    console.error('Error in budget-suggestions:', error)
    return NextResponse.json(
      {
        error: 'Failed to get AI suggestions',
        analyse: "Une erreur s'est produite lors de l'analyse",
        suggestions: [],
        equilibrage_possible: false
      },
      { status: 500 }
    )
  }
}
