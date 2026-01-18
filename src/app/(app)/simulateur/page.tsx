'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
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
  Play,
} from 'lucide-react'
import { Button, Card, Slider } from '@/components/ui'
import {
  REVENUES,
  EXPENSES,
  BASELINE_TOTALS,
  formatMiliardsEuros,
  type RevenueCategory,
  type ExpenseCategory,
  type BudgetCategory,
  type SubCategory,
  type SubSubCategory,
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

// Phase d'animation
type AnimationPhase = 'baseline' | 'animating' | 'complete'

// Fonction pour atténuer et plafonner les impacts du questionnaire
// IMPORTANT: Les valeurs doivent rester raisonnables et réalistes
function processQuestionnaireImpacts(responses: any[]): BudgetAdjustments {
  const adjustments: BudgetAdjustments = {
    revenus: { ...DEFAULT_ADJUSTMENTS.revenus },
    depenses: { ...DEFAULT_ADJUSTMENTS.depenses },
    subCategories: {},
  }

  // Collecter tous les impacts par catégorie
  const impactsByCategory: Record<string, number[]> = {}

  for (const response of responses) {
    const impacts = response.optionData?.impact || []
    for (const impact of impacts) {
      const key = `${impact.type}_${impact.category}`
      if (!impactsByCategory[key]) {
        impactsByCategory[key] = []
      }
      const value = impact.direction === 'increase' ? impact.magnitude : -impact.magnitude
      impactsByCategory[key].push(value)
    }
  }

  // Calculer la valeur finale pour chaque catégorie
  // On utilise une moyenne pondérée + atténuation FORTE pour éviter les extrêmes
  const DAMPENING_FACTOR = 0.12 // Atténue fortement les impacts (88% de réduction)
  const MAX_ADJUSTMENT = 8 // Plafond strict à ±8%
  const SOFT_CAP = 5 // Au-delà de 5%, on atténue encore plus

  for (const [key, values] of Object.entries(impactsByCategory)) {
    const [type, category] = key.split('_')

    // Moyenne des impacts pour cette catégorie
    const average = values.reduce((a, b) => a + b, 0) / values.length

    // Appliquer l'atténuation de base
    let finalValue = average * DAMPENING_FACTOR

    // Atténuation supplémentaire pour les valeurs au-delà du soft cap
    if (Math.abs(finalValue) > SOFT_CAP) {
      const excess = Math.abs(finalValue) - SOFT_CAP
      const sign = finalValue > 0 ? 1 : -1
      finalValue = sign * (SOFT_CAP + excess * 0.3) // Réduction forte au-delà du cap
    }

    // Plafonner les valeurs extrêmes
    finalValue = Math.max(-MAX_ADJUSTMENT, Math.min(MAX_ADJUSTMENT, finalValue))

    // Arrondir à 1 décimale
    finalValue = Math.round(finalValue * 10) / 10

    if (type === 'revenu') {
      adjustments.revenus[category as RevenueCategory] = finalValue
    } else {
      adjustments.depenses[category as ExpenseCategory] = finalValue
    }
  }

  return adjustments
}

// Composant pour les sous-sous-catégories (niveau 3)
function SubSubCategoryItem({
  subSub,
  adjustment,
  onAdjustmentChange,
  type,
  isAnimating,
}: {
  subSub: SubSubCategory
  adjustment: number
  onAdjustmentChange: (value: number) => void
  type: 'revenu' | 'depense'
  isAnimating: boolean
}) {
  const colorClass = type === 'revenu' ? 'text-green-400' : 'text-rouge-400'
  const adjustedValue = subSub.baselineValue * (1 + adjustment / 100)

  return (
    <div className="pl-3 py-2 border-l border-slate-600/50">
      <div className="flex justify-between items-start mb-1.5">
        <div className="flex-1 min-w-0">
          <h5 className="text-xs font-medium text-slate-300 truncate">{subSub.nom}</h5>
          <p className="text-[10px] text-slate-500 truncate">{subSub.description}</p>
        </div>
        <div className="text-right ml-2 flex-shrink-0">
          <p className={`text-xs font-medium ${colorClass}`}>
            {subSub.baselineValue > 0 ? formatMiliardsEuros(adjustedValue) : `${adjustment > 0 ? '+' : ''}${adjustment.toFixed(0)}%`}
          </p>
        </div>
      </div>
      <Slider
        value={adjustment}
        onChange={onAdjustmentChange}
        min={subSub.minAdjustment}
        max={subSub.maxAdjustment}
        colorScale
        size="sm"
        disabled={isAnimating}
      />
    </div>
  )
}

// Composant pour les sous-catégories (niveau 2)
function SubCategoryItem({
  sub,
  adjustment,
  onAdjustmentChange,
  onSubSubAdjustmentChange,
  subSubAdjustments,
  type,
  isAnimating,
  expandedSubSubs,
  onToggleSubSub,
}: {
  sub: SubCategory
  adjustment: number
  onAdjustmentChange: (value: number) => void
  onSubSubAdjustmentChange: (subSubId: string, value: number) => void
  subSubAdjustments: Record<string, number>
  type: 'revenu' | 'depense'
  isAnimating: boolean
  expandedSubSubs: Record<string, boolean>
  onToggleSubSub: (subId: string) => void
}) {
  const colorClass = type === 'revenu' ? 'text-green-400' : 'text-rouge-400'
  const hasSubSubCategories = sub.subSubCategories && sub.subSubCategories.length > 0
  const isSubExpanded = expandedSubSubs[sub.id] || false
  const adjustedValue = sub.baselineValue * (1 + adjustment / 100)

  return (
    <div className="pl-4 border-l-2 border-slate-600">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-medium text-slate-200 truncate">{sub.nom}</h4>
            {hasSubSubCategories && (
              <button
                onClick={() => onToggleSubSub(sub.id)}
                className="p-0.5 hover:bg-slate-700 rounded transition-colors flex-shrink-0"
              >
                {isSubExpanded ? (
                  <ChevronUp className="w-3 h-3 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                )}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate">{sub.description}</p>
        </div>
        <div className="text-right ml-2 flex-shrink-0">
          <p className={`text-sm font-medium ${colorClass}`}>
            {formatMiliardsEuros(adjustedValue)}
          </p>
          <p className="text-[10px] text-slate-600">
            {formatMiliardsEuros(sub.baselineValue)}
          </p>
        </div>
      </div>

      {/* Slider niveau 2 - visible uniquement si pas de sous-sous-catégories ou replié */}
      {(!hasSubSubCategories || !isSubExpanded) && (
        <Slider
          value={adjustment}
          onChange={(v) => {
            onAdjustmentChange(v)
            // Propager aux sous-sous-catégories
            if (hasSubSubCategories) {
              sub.subSubCategories!.forEach((subSub) => {
                onSubSubAdjustmentChange(subSub.id, v)
              })
            }
          }}
          min={sub.minAdjustment}
          max={sub.maxAdjustment}
          colorScale
          size="sm"
          disabled={isAnimating}
        />
      )}

      {/* Sous-sous-catégories (niveau 3) */}
      {hasSubSubCategories && isSubExpanded && (
        <div className="mt-3 space-y-2 bg-slate-900/30 rounded-lg p-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] text-slate-500 uppercase tracking-wide">Détails</span>
            <button
              onClick={() => onToggleSubSub(sub.id)}
              className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-0.5"
            >
              <ChevronUp className="w-2.5 h-2.5" />
              Replier
            </button>
          </div>
          {sub.subSubCategories!.map((subSub) => (
            <SubSubCategoryItem
              key={subSub.id}
              subSub={subSub}
              adjustment={subSubAdjustments[subSub.id] ?? adjustment}
              onAdjustmentChange={(v) => onSubSubAdjustmentChange(subSub.id, v)}
              type={type}
              isAnimating={isAnimating}
            />
          ))}
        </div>
      )}

      {/* Hint pour ouvrir les sous-sous-catégories */}
      {hasSubSubCategories && !isSubExpanded && (
        <button
          onClick={() => onToggleSubSub(sub.id)}
          className="w-full mt-1 py-1 text-[10px] text-purple-400 hover:text-purple-300
                     hover:bg-purple-500/10 rounded transition-colors
                     flex items-center justify-center gap-1"
        >
          <ChevronDown className="w-2.5 h-2.5" />
          Détailler ({sub.subSubCategories!.length} options)
        </button>
      )}
    </div>
  )
}

// Expandable Category Card Component avec support 3 niveaux et animation
function CategoryCard({
  category,
  result,
  adjustment,
  baselineAdjustment,
  onAdjustmentChange,
  onSubAdjustmentChange,
  subAdjustments,
  type,
  isLocked = false,
  isAnimating = false,
  expandedState,
  onToggleExpanded,
  expandedSubSubs,
  onToggleSubSub,
}: {
  category: BudgetCategory
  result: CategoryResult
  adjustment: number
  baselineAdjustment?: number
  onAdjustmentChange: (value: number) => void
  onSubAdjustmentChange: (subId: string, value: number) => void
  subAdjustments: Record<string, number>
  type: 'revenu' | 'depense'
  isLocked?: boolean
  isAnimating?: boolean
  expandedState: boolean
  onToggleExpanded: () => void
  expandedSubSubs: Record<string, boolean>
  onToggleSubSub: (subId: string) => void
}) {
  const hasSubCategories = category.subCategories && category.subCategories.length > 0
  const colorClass = type === 'revenu' ? 'text-green-400' : 'text-rouge-400'

  // Afficher la différence si on est en animation et qu'il y a une différence
  const showDiff = baselineAdjustment !== undefined && adjustment !== baselineAdjustment
  const diff = adjustment - (baselineAdjustment || 0)

  // Compter le nombre total de sous-options
  const totalSubOptions = hasSubCategories
    ? category.subCategories!.reduce((acc, sub) => {
        return acc + 1 + (sub.subSubCategories?.length || 0)
      }, 0)
    : 0

  return (
    <Card
      padding="md"
      className={`bg-slate-800/50 transition-all duration-500 ${isLocked ? 'opacity-60' : ''} ${
        isAnimating && showDiff ? 'ring-2 ring-bleu-500/50' : ''
      }`}
    >
      {/* Main Category Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-white">{category.nom}</h3>
            {isLocked && (
              <span className="text-xs text-slate-500 bg-slate-700 px-2 py-0.5 rounded">
                fixe
              </span>
            )}
            {showDiff && (
              <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                diff > 0 ? 'bg-green-500/20 text-green-400' : 'bg-rouge-500/20 text-rouge-400'
              }`}>
                {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
              </span>
            )}
            {hasSubCategories && !isLocked && (
              <button
                onClick={onToggleExpanded}
                className="p-1 hover:bg-slate-700 rounded transition-colors"
              >
                {expandedState ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">{category.description}</p>
        </div>
        <div className="text-right ml-4 flex-shrink-0">
          <p className={`font-bold ${colorClass} transition-all duration-500`}>
            {formatMiliardsEuros(result.adjusted)}
          </p>
          <p className="text-xs text-slate-500">
            Base: {formatMiliardsEuros(category.baselineValue)}
          </p>
        </div>
      </div>

      {/* Main Category Slider - shown when no sub-categories OR when collapsed */}
      {(!hasSubCategories || !expandedState) && (
        <div>
          <Slider
            value={adjustment}
            onChange={(v) => {
              onAdjustmentChange(v)
              // Propager à toutes les sous-catégories quand on utilise le slider principal
              if (hasSubCategories) {
                category.subCategories!.forEach((sub) => {
                  onSubAdjustmentChange(sub.id, v)
                  // Et aux sous-sous-catégories
                  sub.subSubCategories?.forEach((subSub) => {
                    onSubAdjustmentChange(subSub.id, v)
                  })
                })
              }
            }}
            min={category.minAdjustment}
            max={category.maxAdjustment}
            colorScale
            disabled={isLocked || isAnimating}
          />
          {hasSubCategories && !isLocked && (
            <p className="text-xs text-slate-500 mt-1 text-center italic">
              Ajustement global appliqué à tous les postes
            </p>
          )}
        </div>
      )}

      {/* Sub Categories (niveau 2) */}
      {hasSubCategories && expandedState && (
        <div className="mt-4 pt-4 border-t border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs text-slate-400">Ajustement par poste</span>
            <button
              onClick={onToggleExpanded}
              className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1"
            >
              <ChevronUp className="w-3 h-3" />
              Replier
            </button>
          </div>
          <div className="space-y-4">
            {category.subCategories!.map((sub) => {
              const subAdj = subAdjustments[sub.id] ?? adjustment

              return (
                <SubCategoryItem
                  key={sub.id}
                  sub={sub}
                  adjustment={subAdj}
                  onAdjustmentChange={(v) => onSubAdjustmentChange(sub.id, v)}
                  onSubSubAdjustmentChange={onSubAdjustmentChange}
                  subSubAdjustments={subAdjustments}
                  type={type}
                  isAnimating={isAnimating}
                  expandedSubSubs={expandedSubSubs}
                  onToggleSubSub={onToggleSubSub}
                />
              )
            })}
          </div>
        </div>
      )}

      {/* Expand hint */}
      {hasSubCategories && !expandedState && !isLocked && (
        <button
          onClick={onToggleExpanded}
          className="w-full mt-2 py-1.5 text-xs text-bleu-400 hover:text-bleu-300
                     hover:bg-bleu-500/10 rounded-lg transition-colors
                     flex items-center justify-center gap-1"
        >
          <ChevronDown className="w-3 h-3" />
          Ajuster finement ({totalSubOptions} options)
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

          {loading && (
            <div className="flex items-center gap-3 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyse en cours...</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rouge-500/10 border border-rouge-500/30 rounded-lg">
              <p className="text-sm text-rouge-400">{error}</p>
            </div>
          )}

          {response && !loading && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-700/50 rounded-lg">
                <p className="text-slate-300">{response.analyse}</p>
              </div>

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
  const [targetAdjustments, setTargetAdjustments] = useState<BudgetAdjustments | null>(null)
  const [showAIPanel, setShowAIPanel] = useState(false)

  // Animation state
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>('baseline')
  const [hasQuestionnaireData, setHasQuestionnaireData] = useState(false)
  const animationRef = useRef<NodeJS.Timeout | null>(null)

  // État d'expansion des catégories (niveau 1) - persistant
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
  // État d'expansion des sous-catégories (niveau 2) - persistant
  const [expandedSubSubs, setExpandedSubSubs] = useState<Record<string, boolean>>({})

  // Toggles pour les accordéons
  const toggleCategoryExpanded = (categoryId: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }))
  }

  const toggleSubSubExpanded = (subId: string) => {
    setExpandedSubSubs(prev => ({
      ...prev,
      [subId]: !prev[subId]
    }))
  }

  // Load questionnaire impacts on mount
  useEffect(() => {
    const stored = sessionStorage.getItem('questionnaire_responses')
    if (stored) {
      try {
        const responses = JSON.parse(stored)
        if (responses.length > 0) {
          // Calculer les ajustements cibles avec atténuation
          const processedAdjustments = processQuestionnaireImpacts(responses)
          setTargetAdjustments(processedAdjustments)
          setHasQuestionnaireData(true)

          // Commencer par montrer le budget de base
          setAdjustments(DEFAULT_ADJUSTMENTS)
          setAnimationPhase('baseline')
        }
      } catch (e) {
        console.error('Failed to parse questionnaire responses', e)
      }
    }
  }, [])

  // État pour le compteur d'animation
  const [animationProgress, setAnimationProgress] = useState(0)

  // Fonction pour lancer l'animation améliorée
  const startAnimation = () => {
    if (!targetAdjustments) return

    setAnimationPhase('animating')
    setAnimationProgress(0)

    // Animation plus longue et fluide sur 2.5 secondes
    const duration = 2500
    const startTime = Date.now()
    const startAdjustments = { ...DEFAULT_ADJUSTMENTS }

    // Easing function avec léger rebond à la fin
    const easeOutBack = (x: number): number => {
      const c1 = 1.70158
      const c3 = c1 + 1
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
    }

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(1, elapsed / duration)

      // Update progress indicator
      setAnimationProgress(Math.round(progress * 100))

      // Animation décalée : revenus d'abord (0-60%), puis dépenses (30-100%)
      const revenusProgress = Math.min(1, progress / 0.65)
      const depensesProgress = Math.max(0, Math.min(1, (progress - 0.25) / 0.75))

      // Appliquer l'easing
      const easedRevenus = easeOutBack(revenusProgress)
      const easedDepenses = easeOutBack(depensesProgress)

      // Interpoler les valeurs
      const currentAdjustments: BudgetAdjustments = {
        revenus: {} as any,
        depenses: {} as any,
        subCategories: {},
      }

      for (const key of Object.keys(startAdjustments.revenus) as RevenueCategory[]) {
        const start = startAdjustments.revenus[key]
        const target = targetAdjustments.revenus[key]
        currentAdjustments.revenus[key] = start + (target - start) * easedRevenus
      }

      for (const key of Object.keys(startAdjustments.depenses) as ExpenseCategory[]) {
        const start = startAdjustments.depenses[key]
        const target = targetAdjustments.depenses[key]
        currentAdjustments.depenses[key] = start + (target - start) * easedDepenses
      }

      setAdjustments(currentAdjustments)

      if (progress < 1) {
        animationRef.current = setTimeout(animate, 16) // ~60fps
      } else {
        setAnimationPhase('complete')
        setAnimationProgress(100)
      }
    }

    animate()
  }

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current)
      }
    }
  }, [])

  // Calculate budget
  const budget = useMemo(() => calculateBudget(adjustments), [adjustments])
  const baselineBudget = useMemo(() => calculateBudget(DEFAULT_ADJUSTMENTS), [])
  const balanceStatus = getBalanceStatus(budget.solde)

  // Calculer le pourcentage de déficit/excédent par rapport aux dépenses
  const deficitPercentage = ((budget.solde) / budget.depenses.total) * 100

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

    if (suggestion.sousCategorie) {
      updateSubCategory(suggestion.sousCategorie, adjustment)
    } else {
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
    sessionStorage.setItem('budget_adjustments', JSON.stringify(adjustments))
    sessionStorage.setItem('budget_result', JSON.stringify(budget))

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

  const isAnimating = animationPhase === 'animating'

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

        {/* Animation Banner - montré si on a des données du questionnaire et qu'on n'a pas encore animé */}
        {hasQuestionnaireData && animationPhase === 'baseline' && (
          <div className="mb-6 p-4 bg-bleu-500/10 border border-bleu-500/30 rounded-xl">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-white font-medium">
                  Vos réponses au questionnaire ont été analysées
                </p>
                <p className="text-sm text-slate-400 mt-1">
                  Le budget ci-dessous est le budget actuel de la France. Cliquez pour voir l'impact de vos choix.
                </p>
              </div>
              <Button onClick={startAnimation}>
                <Play className="w-4 h-4" />
                Voir mes choix
              </Button>
            </div>
          </div>
        )}

        {/* Animation in progress - amélioration visuelle */}
        {isAnimating && (
          <div className="mb-6 p-4 bg-gradient-to-r from-purple-500/10 via-bleu-500/10 to-purple-500/10 border border-purple-500/30 rounded-xl overflow-hidden relative">
            {/* Barre de progression animée */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-bleu-500/20 transition-all duration-100"
              style={{ width: `${animationProgress}%` }}
            />
            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
                  <div className="absolute inset-0 animate-ping opacity-50">
                    <Loader2 className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
                <div>
                  <p className="text-white font-medium">
                    Application de vos choix au budget...
                  </p>
                  <p className="text-sm text-slate-400">
                    {animationProgress < 40
                      ? 'Ajustement des recettes...'
                      : animationProgress < 80
                        ? 'Ajustement des dépenses...'
                        : 'Finalisation...'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-purple-400">{animationProgress}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Balance Indicator - Fixed at top */}
        <div
          className={`
            sticky top-20 z-40 mb-8 p-4 rounded-xl border-2 backdrop-blur-sm transition-all duration-500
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
                <div className="flex items-center gap-3">
                  <p className={`text-xl font-bold ${balanceStatus.color}`}>
                    {balanceStatus.label}
                  </p>
                  {/* Pourcentage de déficit/excédent */}
                  <span className={`text-sm font-medium px-2 py-0.5 rounded ${
                    budget.solde >= 0
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-rouge-500/20 text-rouge-400'
                  }`}>
                    {deficitPercentage >= 0 ? '+' : ''}{deficitPercentage.toFixed(1)}% du budget
                  </span>
                </div>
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
            <div className="h-3 bg-slate-700 rounded-full overflow-hidden relative">
              {/* Marqueur central (équilibre) */}
              <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/30 z-10" />
              <div
                className={`h-full transition-all duration-500 ${
                  budget.solde >= 0 ? 'bg-green-500' : 'bg-rouge-500'
                }`}
                style={{
                  width: `${Math.min(100, Math.max(0, (budget.revenus.total / budget.depenses.total) * 50))}%`,
                }}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-slate-500">
              <span>Déficit</span>
              <span className="font-medium">Équilibre</span>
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
                  <span className="text-xs text-slate-500 ml-2">
                    (base: {formatMiliardsEuros(BASELINE_TOTALS.revenus)})
                  </span>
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
                    baselineAdjustment={animationPhase !== 'baseline' ? 0 : undefined}
                    onAdjustmentChange={(v) => updateRevenu(id as RevenueCategory, v)}
                    onSubAdjustmentChange={updateSubCategory}
                    subAdjustments={adjustments.subCategories}
                    type="revenu"
                    isAnimating={isAnimating}
                    expandedState={expandedCategories[id] || false}
                    onToggleExpanded={() => toggleCategoryExpanded(id)}
                    expandedSubSubs={expandedSubSubs}
                    onToggleSubSub={toggleSubSubExpanded}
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
                  <span className="text-xs text-slate-500 ml-2">
                    (base: {formatMiliardsEuros(BASELINE_TOTALS.depenses)})
                  </span>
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
                    baselineAdjustment={animationPhase !== 'baseline' ? 0 : undefined}
                    onAdjustmentChange={(v) => updateDepense(id as ExpenseCategory, v)}
                    onSubAdjustmentChange={updateSubCategory}
                    subAdjustments={adjustments.subCategories}
                    type="depense"
                    isLocked={isLocked}
                    isAnimating={isAnimating}
                    expandedState={expandedCategories[id] || false}
                    onToggleExpanded={() => toggleCategoryExpanded(id)}
                    expandedSubSubs={expandedSubSubs}
                    onToggleSubSub={toggleSubSubExpanded}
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
