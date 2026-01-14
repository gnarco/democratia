'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Check,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react'
import { Button, Card, Slider } from '@/components/ui'
import {
  REVENUES,
  EXPENSES,
  formatMiliardsEuros,
  type RevenueCategory,
  type ExpenseCategory,
  type BudgetCategory,
} from '@/constants/budget'
import {
  calculateBudget,
  getBalanceStatus,
  getBudgetStateForAI,
  DEFAULT_ADJUSTMENTS,
  type BudgetAdjustments,
  type CategoryResult,
} from '@/lib/budget/calculator'
import type { AIResponse, BudgetSuggestion } from '@/lib/claude/client'

// Expandable Category Card Component
function CategoryCard({
  category,
  result,
  adjustment,
  onAdjustmentChange,
  onSubAdjustmentChange,
  subAdjustments,
  type,
  isLocked = false,
}: {
  category: BudgetCategory
  result: CategoryResult
  adjustment: number
  onAdjustmentChange: (value: number) => void
  onSubAdjustmentChange: (subId: string, value: number) => void
  subAdjustments: Record<string, number>
  type: 'revenu' | 'depense'
  isLocked?: boolean
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const hasSubCategories = category.subCategories && category.subCategories.length > 0
  const colorClass = type === 'revenu' ? 'text-green-400' : 'text-rouge-400'

  return (
    <Card
      padding="md"
      className={`bg-slate-800/50 transition-all ${isLocked ? 'opacity-60' : ''}`}
    >
      {/* Main Category Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-white">{category.nom}</h3>
            {isLocked && (
              <span className="text-xs text-slate-500 bg-slate-700 px-2 py-0.5 rounded">
                fixe
              </span>
            )}
            {hasSubCategories && !isLocked && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 hover:bg-slate-700 rounded transition-colors"
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">{category.description}</p>
        </div>
        <div className="text-right ml-4">
          <p className={`font-bold ${colorClass}`}>
            {formatMiliardsEuros(result.adjusted)}
          </p>
          <p className="text-xs text-slate-500">
            Base: {formatMiliardsEuros(category.baselineValue)}
          </p>
        </div>
      </div>

      {/* Main Category Slider - shown when no sub-categories OR when collapsed */}
      {(!hasSubCategories || !isExpanded) && (
        <div>
          <Slider
            value={adjustment}
            onChange={(v) => {
              onAdjustmentChange(v)
              // Reset all sub-category adjustments when main slider is used
              if (hasSubCategories) {
                category.subCategories!.forEach((sub) => {
                  onSubAdjustmentChange(sub.id, v)
                })
              }
            }}
            min={category.minAdjustment}
            max={category.maxAdjustment}
            colorScale
            disabled={isLocked}
          />
          {hasSubCategories && !isLocked && (
            <p className="text-xs text-slate-500 mt-1 text-center italic">
              Ajustement global appliqué à toutes les sous-catégories
            </p>
          )}
        </div>
      )}

      {/* Sub Categories */}
      {hasSubCategories && isExpanded && (
        <div className="mt-4 pt-4 border-t border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs text-slate-400">Ajustement par poste</span>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1"
            >
              <ChevronUp className="w-3 h-3" />
              Replier
            </button>
          </div>
          <div className="space-y-4">
            {category.subCategories!.map((sub) => {
              const subResult = result.subCategories?.find((s) => s.id === sub.id)
              const subAdj = subAdjustments[sub.id] ?? adjustment

              return (
                <div key={sub.id} className="pl-4 border-l-2 border-slate-600">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="text-sm font-medium text-slate-200">{sub.nom}</h4>
                      <p className="text-xs text-slate-500">{sub.description}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${colorClass}`}>
                        {formatMiliardsEuros(subResult?.adjusted || sub.baselineValue)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {formatMiliardsEuros(sub.baselineValue)}
                      </p>
                    </div>
                  </div>
                  <Slider
                    value={subAdj}
                    onChange={(v) => onSubAdjustmentChange(sub.id, v)}
                    min={sub.minAdjustment}
                    max={sub.maxAdjustment}
                    colorScale
                    size="sm"
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Expand hint */}
      {hasSubCategories && !isExpanded && !isLocked && (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full mt-2 py-1.5 text-xs text-bleu-400 hover:text-bleu-300
                     hover:bg-bleu-500/10 rounded-lg transition-colors
                     flex items-center justify-center gap-1"
        >
          <ChevronDown className="w-3 h-3" />
          Ajuster finement ({category.subCategories!.length} postes)
        </button>
      )}
    </Card>
  )
}

// AI Panel Component
function AIPanel({
  budget,
  adjustments,
  onApplySuggestion,
  isVisible,
}: {
  budget: ReturnType<typeof calculateBudget>
  adjustments: BudgetAdjustments
  onApplySuggestion: (suggestion: BudgetSuggestion) => void
  isVisible: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<AIResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchSuggestions = async () => {
    setLoading(true)
    setError(null)

    try {
      const budgetState = getBudgetStateForAI(adjustments, budget)
      const res = await fetch('/api/budget-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetState }),
      })

      if (!res.ok) {
        throw new Error('Erreur lors de la requête')
      }

      const data: AIResponse = await res.json()
      setResponse(data)
    } catch (err) {
      setError("Impossible d'obtenir des suggestions. Vérifiez votre connexion.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (!isVisible) return null

  return (
    <Card className="mt-8" padding="lg">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-6 h-6 text-purple-400" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Assistant IA</h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchSuggestions}
              loading={loading}
            >
              {response ? 'Actualiser' : 'Analyser mon budget'}
            </Button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center gap-3 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyse en cours...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="p-4 bg-rouge-500/10 border border-rouge-500/30 rounded-lg">
              <p className="text-sm text-rouge-400">{error}</p>
            </div>
          )}

          {/* Response */}
          {response && !loading && (
            <div className="space-y-4">
              {/* Analysis */}
              <div className="p-4 bg-slate-700/50 rounded-lg">
                <p className="text-slate-300">{response.analyse}</p>
              </div>

              {/* Suggestions */}
              {response.suggestions.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-slate-400">
                    Suggestions d&apos;équilibrage
                  </h4>
                  {response.suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className="p-4 bg-slate-800 border border-slate-700 rounded-lg"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-xs px-2 py-0.5 rounded ${
                                suggestion.action === 'augmenter'
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-rouge-500/20 text-rouge-400'
                              }`}
                            >
                              {suggestion.action === 'augmenter' ? '↑' : '↓'}{' '}
                              {suggestion.action}
                            </span>
                            <span className="font-medium text-white">
                              {suggestion.categorie}
                              {suggestion.sousCategorie && ` > ${suggestion.sousCategorie}`}
                            </span>
                          </div>
                          <p className="text-sm text-slate-400">
                            {suggestion.justification}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Impact: {suggestion.action === 'augmenter' ? '+' : '-'}
                            {suggestion.montant.toFixed(1)} Md€ ({suggestion.pourcentage > 0 ? '+' : ''}
                            {suggestion.pourcentage.toFixed(1)}%)
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onApplySuggestion(suggestion)}
                        >
                          Appliquer
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Balance Status */}
              <div
                className={`p-3 rounded-lg ${
                  response.equilibrage_possible
                    ? 'bg-green-500/10 border border-green-500/30'
                    : 'bg-yellow-500/10 border border-yellow-500/30'
                }`}
              >
                <p
                  className={`text-sm ${
                    response.equilibrage_possible ? 'text-green-400' : 'text-yellow-400'
                  }`}
                >
                  {response.equilibrage_possible
                    ? "✓ L'équilibrage est possible avec ces ajustements"
                    : '⚠ Des ajustements importants sont nécessaires'}
                </p>
              </div>
            </div>
          )}

          {/* Default message if no response yet */}
          {!response && !loading && !error && (
            <p className="text-slate-400">
              {budget.isBalanced
                ? 'Votre budget est équilibré. Vous pouvez demander des suggestions pour optimiser votre allocation.'
                : budget.solde < 0
                  ? `Votre budget présente un déficit de ${formatMiliardsEuros(Math.abs(budget.solde))}. Cliquez sur "Analyser" pour obtenir des suggestions d'équilibrage.`
                  : `Vous avez un excédent de ${formatMiliardsEuros(budget.solde)}. L'IA peut vous suggérer comment l'utiliser.`}
            </p>
          )}
        </div>
      </div>
    </Card>
  )
}

export default function SimulateurPage() {
  const router = useRouter()
  const [adjustments, setAdjustments] = useState<BudgetAdjustments>(DEFAULT_ADJUSTMENTS)
  const [showAIPanel, setShowAIPanel] = useState(false)

  // Load questionnaire impacts on mount
  useEffect(() => {
    const stored = sessionStorage.getItem('questionnaire_responses')
    if (stored) {
      try {
        const responses = JSON.parse(stored)
        const allImpacts = responses.flatMap(
          (r: { optionData: { impact: unknown[] } }) => r.optionData.impact || []
        )
        if (allImpacts.length > 0) {
          const newAdjustments = { ...DEFAULT_ADJUSTMENTS, subCategories: {} }
          for (const impact of allImpacts) {
            const value =
              impact.direction === 'increase' ? impact.magnitude : -impact.magnitude
            if (impact.type === 'revenu') {
              newAdjustments.revenus[impact.category as RevenueCategory] =
                (newAdjustments.revenus[impact.category as RevenueCategory] || 0) + value
            } else {
              newAdjustments.depenses[impact.category as ExpenseCategory] =
                (newAdjustments.depenses[impact.category as ExpenseCategory] || 0) + value
            }
          }
          setAdjustments(newAdjustments)
        }
      } catch (e) {
        console.error('Failed to parse questionnaire responses', e)
      }
    }
  }, [])

  // Calculate budget
  const budget = useMemo(() => calculateBudget(adjustments), [adjustments])
  const balanceStatus = getBalanceStatus(budget.solde)

  // Update handlers
  const updateRevenu = (category: RevenueCategory, value: number) => {
    setAdjustments((prev) => ({
      ...prev,
      revenus: { ...prev.revenus, [category]: value },
    }))
  }

  const updateDepense = (category: ExpenseCategory, value: number) => {
    if (category === 'charge_dette') return
    setAdjustments((prev) => ({
      ...prev,
      depenses: { ...prev.depenses, [category]: value },
    }))
  }

  const updateSubCategory = (subId: string, value: number) => {
    setAdjustments((prev) => ({
      ...prev,
      subCategories: { ...prev.subCategories, [subId]: value },
    }))
  }

  const applySuggestion = (suggestion: BudgetSuggestion) => {
    const adjustment = suggestion.action === 'augmenter'
      ? suggestion.pourcentage
      : -Math.abs(suggestion.pourcentage)

    // Check if it's a sub-category
    if (suggestion.sousCategorie) {
      updateSubCategory(suggestion.sousCategorie, adjustment)
    } else {
      // Check if it's a revenue or expense
      const revenueKeys = Object.keys(REVENUES)
      const expenseKeys = Object.keys(EXPENSES)

      if (revenueKeys.includes(suggestion.categorie)) {
        updateRevenu(suggestion.categorie as RevenueCategory, adjustment)
      } else if (expenseKeys.includes(suggestion.categorie)) {
        updateDepense(suggestion.categorie as ExpenseCategory, adjustment)
      }
    }
  }

  const handleFinish = async () => {
    // Sauvegarder en session pour affichage immédiat
    sessionStorage.setItem('budget_adjustments', JSON.stringify(adjustments))
    sessionStorage.setItem('budget_result', JSON.stringify(budget))

    // Sauvegarder en BDD
    try {
      const revenusData: Record<string, number> = {}
      const depensesData: Record<string, number> = {}

      budget.revenus.categories.forEach((cat) => {
        revenusData[cat.id] = cat.adjusted
      })
      budget.depenses.categories.forEach((cat) => {
        depensesData[cat.id] = cat.adjusted
      })

      await fetch('/api/budget-simulations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          revenus: revenusData,
          depenses: depensesData,
          totalRevenus: budget.revenus.total,
          totalDepenses: budget.depenses.total,
          solde: budget.solde,
          isFinal: true,
        }),
      })
    } catch (error) {
      console.error('Erreur sauvegarde simulation:', error)
    }

    router.push('/resultats')
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Simulateur de Budget</h1>
          <p className="mt-2 text-slate-400">
            Ajustez les recettes et dépenses pour atteindre l&apos;équilibre budgétaire
          </p>
        </div>

        {/* Balance Indicator - Fixed at top */}
        <div
          className={`
            sticky top-20 z-40 mb-8 p-4 rounded-xl border-2 backdrop-blur-sm
            ${
              budget.isBalanced
                ? 'bg-green-500/10 border-green-500/50'
                : budget.solde > 0
                  ? 'bg-green-500/10 border-green-500/50'
                  : 'bg-rouge-500/10 border-rouge-500/50'
            }
          `}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              {budget.isBalanced ? (
                <Check className="w-8 h-8 text-green-400" />
              ) : budget.solde > 0 ? (
                <TrendingUp className="w-8 h-8 text-green-400" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-rouge-400" />
              )}
              <div>
                <p className={`text-xl font-bold ${balanceStatus.color}`}>
                  {balanceStatus.label}
                </p>
                <p className="text-sm text-slate-400">
                  Recettes: {formatMiliardsEuros(budget.revenus.total)} | Dépenses:{' '}
                  {formatMiliardsEuros(budget.depenses.total)}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowAIPanel(!showAIPanel)}>
                <Sparkles className="w-5 h-5" />
                {showAIPanel ? 'Masquer IA' : 'Aide IA'}
              </Button>
              <Button
                onClick={handleFinish}
                disabled={!budget.isBalanced && budget.solde < -50}
              >
                Voir les résultats
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Balance Bar */}
          <div className="mt-4">
            <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  budget.solde >= 0 ? 'bg-green-500' : 'bg-rouge-500'
                }`}
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, (budget.revenus.total / budget.depenses.total) * 50)
                  )}%`,
                }}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-slate-500">
              <span>Déficit</span>
              <span>Équilibre</span>
              <span>Excédent</span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Revenues Panel */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Recettes</h2>
                <p className="text-sm text-slate-400">
                  Total: {formatMiliardsEuros(budget.revenus.total)}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {Object.entries(REVENUES).map(([id, category]) => {
                const result = budget.revenus.categories.find((c) => c.id === id)!
                return (
                  <CategoryCard
                    key={id}
                    category={category}
                    result={result}
                    adjustment={adjustments.revenus[id as RevenueCategory]}
                    onAdjustmentChange={(v) => updateRevenu(id as RevenueCategory, v)}
                    onSubAdjustmentChange={updateSubCategory}
                    subAdjustments={adjustments.subCategories}
                    type="revenu"
                  />
                )
              })}
            </div>
          </div>

          {/* Expenses Panel */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-rouge-500/20 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-rouge-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Dépenses</h2>
                <p className="text-sm text-slate-400">
                  Total: {formatMiliardsEuros(budget.depenses.total)}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {Object.entries(EXPENSES).map(([id, category]) => {
                const result = budget.depenses.categories.find((c) => c.id === id)!
                const isLocked = id === 'charge_dette'
                return (
                  <CategoryCard
                    key={id}
                    category={category}
                    result={result}
                    adjustment={adjustments.depenses[id as ExpenseCategory]}
                    onAdjustmentChange={(v) => updateDepense(id as ExpenseCategory, v)}
                    onSubAdjustmentChange={updateSubCategory}
                    subAdjustments={adjustments.subCategories}
                    type="depense"
                    isLocked={isLocked}
                  />
                )
              })}
            </div>
          </div>
        </div>

        {/* AI Panel */}
        <AIPanel
          budget={budget}
          adjustments={adjustments}
          onApplySuggestion={applySuggestion}
          isVisible={showAIPanel}
        />
      </div>
    </div>
  )
}
