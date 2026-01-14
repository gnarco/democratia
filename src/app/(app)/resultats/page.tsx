'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Award,
  BarChart3,
  Download,
  Share2,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Check,
  PieChart,
  ArrowLeft,
} from 'lucide-react'
import { Button, Card } from '@/components/ui'
import {
  BASELINE_TOTALS,
  formatMiliardsEuros,
} from '@/constants/budget'
import {
  calculateBudget,
  getBalanceStatus,
  DEFAULT_ADJUSTMENTS,
  type BudgetAdjustments,
  type BudgetResult,
} from '@/lib/budget/calculator'
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts'

interface IdeologicalProfile {
  redistribution: number
  interventionEtat: number
  ecologie: number
  liberalisme: number
  solidarite: number
}

function calculateProfile(
  responses: { optionData: { ideologicalWeight: Partial<IdeologicalProfile> } }[],
  budget: BudgetResult
): IdeologicalProfile {
  const profile: IdeologicalProfile = {
    redistribution: 50,
    interventionEtat: 50,
    ecologie: 50,
    liberalisme: 50,
    solidarite: 50,
  }

  // Calculer à partir des réponses si disponibles
  if (responses && responses.length > 0) {
    const weights = responses.map((r) => r.optionData?.ideologicalWeight || {})

    for (const key of Object.keys(profile) as (keyof IdeologicalProfile)[]) {
      const values = weights
        .map((w) => w[key])
        .filter((v) => v !== undefined) as number[]

      if (values.length > 0) {
        const avg = values.reduce((a, b) => a + b, 0) / values.length
        profile[key] = Math.round(50 + avg / 2)
      }
    }
  }

  // Ajuster en fonction des choix budgétaires
  const socialCat = budget.depenses.categories.find((c) => c.id === 'social')
  const ecoCat = budget.depenses.categories.find((c) => c.id === 'ecologie')
  const eduCat = budget.depenses.categories.find((c) => c.id === 'education')
  const regalCat = budget.depenses.categories.find((c) => c.id === 'regalien')

  if (socialCat && socialCat.adjustment !== 0) {
    profile.redistribution = Math.min(100, Math.max(0, profile.redistribution + socialCat.adjustment))
    profile.solidarite = Math.min(100, Math.max(0, profile.solidarite + socialCat.adjustment))
  }

  if (ecoCat && ecoCat.adjustment !== 0) {
    profile.ecologie = Math.min(100, Math.max(0, profile.ecologie + ecoCat.adjustment))
  }

  if (eduCat && eduCat.adjustment !== 0) {
    profile.interventionEtat = Math.min(100, Math.max(0, profile.interventionEtat + eduCat.adjustment / 2))
  }

  if (regalCat && regalCat.adjustment !== 0) {
    profile.interventionEtat = Math.min(100, Math.max(0, profile.interventionEtat + regalCat.adjustment / 2))
  }

  // Calculer le libéralisme inverse de l'intervention
  profile.liberalisme = 100 - profile.interventionEtat

  return profile
}

function getProfileLabel(profile: IdeologicalProfile): string {
  const labels: string[] = []

  if (profile.redistribution > 60) labels.push('Redistributif')
  else if (profile.redistribution < 40) labels.push('Méritocratique')

  if (profile.interventionEtat > 60) labels.push('Interventionniste')
  else if (profile.interventionEtat < 40) labels.push('Libéral')

  if (profile.ecologie > 60) labels.push('Écologiste')
  if (profile.solidarite > 60) labels.push('Solidaire')

  return labels.length > 0 ? labels.join(' • ') : 'Équilibré'
}

const EXPENSE_COLORS = [
  '#6b7280', // dette - gris
  '#1e40af', // régalien - bleu foncé
  '#ec4899', // social - rose
  '#8b5cf6', // éducation - violet
  '#ef4444', // santé - rouge
  '#22c55e', // écologie - vert
  '#64748b', // autres - slate
]

export default function ResultatsPage() {
  const router = useRouter()
  const [adjustments, setAdjustments] = useState<BudgetAdjustments>(DEFAULT_ADJUSTMENTS)
  const [responses, setResponses] = useState<{ optionData: { ideologicalWeight: Partial<IdeologicalProfile> } }[]>([])

  useEffect(() => {
    // Load budget adjustments
    const budgetData = sessionStorage.getItem('budget_adjustments')
    if (budgetData) {
      try {
        setAdjustments(JSON.parse(budgetData))
      } catch (e) {
        console.error('Failed to parse budget adjustments', e)
      }
    }

    // Load questionnaire responses
    const responseData = sessionStorage.getItem('questionnaire_responses')
    if (responseData) {
      try {
        setResponses(JSON.parse(responseData))
      } catch (e) {
        console.error('Failed to parse responses', e)
      }
    }
  }, [])

  const budget = useMemo(() => calculateBudget(adjustments), [adjustments])
  const balanceStatus = getBalanceStatus(budget.solde)
  const profile = useMemo(() => calculateProfile(responses, budget), [responses, budget])
  const profileLabel = getProfileLabel(profile)

  // Données pour le graphique en camembert des dépenses
  const expensePieData = budget.depenses.categories.map((cat) => ({
    name: cat.nom,
    value: cat.adjusted,
  }))

  // Données pour le graphique comparatif
  const comparisonData = [
    {
      name: 'Recettes',
      'Votre budget': budget.revenus.total,
      'Budget réel': BASELINE_TOTALS.revenus,
    },
    {
      name: 'Dépenses',
      'Votre budget': budget.depenses.total,
      'Budget réel': BASELINE_TOTALS.depenses,
    },
  ]

  // Données pour le radar du profil
  const radarData = [
    { axis: 'Redistribution', value: profile.redistribution },
    { axis: 'Intervention État', value: profile.interventionEtat },
    { axis: 'Écologie', value: profile.ecologie },
    { axis: 'Solidarité', value: profile.solidarite },
    { axis: 'Libéralisme', value: profile.liberalisme },
  ]

  const handleRestart = () => {
    sessionStorage.removeItem('questionnaire_responses')
    sessionStorage.removeItem('budget_adjustments')
    sessionStorage.removeItem('budget_result')
    router.push('/questionnaire')
  }

  const handleBackToSimulator = () => {
    router.push('/simulateur')
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-bleu-600/30 to-purple-600/30 flex items-center justify-center mx-auto mb-4">
            <Award className="w-10 h-10 text-bleu-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Vos Résultats</h1>
          <p className="mt-2 text-xl text-slate-400">
            Profil: <span className="text-bleu-400 font-semibold">{profileLabel}</span>
          </p>
        </div>

        {/* Budget Summary Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Revenus */}
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5" padding="lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Total Recettes</span>
            </div>
            <p className="text-3xl font-bold text-green-400">
              {formatMiliardsEuros(budget.revenus.total)}
            </p>
            <p className="text-sm text-slate-500 mt-2">
              {budget.revenus.total > BASELINE_TOTALS.revenus ? '+' : ''}
              {((budget.revenus.total - BASELINE_TOTALS.revenus) / BASELINE_TOTALS.revenus * 100).toFixed(1)}%
              vs budget réel
            </p>
          </Card>

          {/* Depenses */}
          <Card className="bg-gradient-to-br from-rouge-500/10 to-rouge-500/5" padding="lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-rouge-400" />
              <span className="text-sm text-slate-400">Total Dépenses</span>
            </div>
            <p className="text-3xl font-bold text-rouge-400">
              {formatMiliardsEuros(budget.depenses.total)}
            </p>
            <p className="text-sm text-slate-500 mt-2">
              {budget.depenses.total > BASELINE_TOTALS.depenses ? '+' : ''}
              {((budget.depenses.total - BASELINE_TOTALS.depenses) / BASELINE_TOTALS.depenses * 100).toFixed(1)}%
              vs budget réel
            </p>
          </Card>

          {/* Solde */}
          <Card
            className={`bg-gradient-to-br ${
              budget.isBalanced || budget.solde > 0
                ? 'from-green-500/10 to-green-500/5'
                : 'from-rouge-500/10 to-rouge-500/5'
            }`}
            padding="lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-400">Solde</span>
            </div>
            <p
              className={`text-3xl font-bold ${
                budget.isBalanced || budget.solde > 0 ? 'text-green-400' : 'text-rouge-400'
              }`}
            >
              {budget.solde >= 0 ? '+' : ''}
              {formatMiliardsEuros(budget.solde)}
            </p>
            <p className={`text-sm mt-2 ${balanceStatus.color}`}>
              {balanceStatus.label}
            </p>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Expense Pie Chart */}
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-bleu-400" />
              Répartition des Dépenses
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={{ stroke: '#64748b' }}
                  >
                    {expensePieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatMiliardsEuros(value)}
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Profile Radar */}
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-bleu-400" />
              Profil Idéologique
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis
                    dataKey="axis"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <Radar
                    name="Profil"
                    dataKey="value"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Comparison Chart */}
        <Card className="mb-8" padding="lg">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-bleu-400" />
            Comparaison avec le Budget Réel
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => `${v} Md€`} stroke="#64748b" />
                <YAxis type="category" dataKey="name" stroke="#64748b" width={80} />
                <Tooltip
                  formatter={(value: number) => formatMiliardsEuros(value)}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="Votre budget" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                <Bar dataKey="Budget réel" fill="#64748b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Detailed Breakdown */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Revenus Detail */}
          <Card padding="md">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Détail des Recettes
            </h3>
            <div className="space-y-3">
              {budget.revenus.categories.map((cat) => (
                <div key={cat.id} className="flex justify-between items-center">
                  <span className="text-slate-300">{cat.nom}</span>
                  <div className="text-right">
                    <span className="font-medium text-white">
                      {formatMiliardsEuros(cat.adjusted)}
                    </span>
                    {cat.adjustment !== 0 && (
                      <span
                        className={`ml-2 text-xs ${
                          cat.adjustment > 0 ? 'text-green-400' : 'text-rouge-400'
                        }`}
                      >
                        ({cat.adjustment > 0 ? '+' : ''}{cat.adjustment}%)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Depenses Detail */}
          <Card padding="md">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rouge-400" />
              Détail des Dépenses
            </h3>
            <div className="space-y-3">
              {budget.depenses.categories.map((cat) => (
                <div key={cat.id} className="flex justify-between items-center">
                  <span className="text-slate-300">{cat.nom}</span>
                  <div className="text-right">
                    <span className="font-medium text-white">
                      {formatMiliardsEuros(cat.adjusted)}
                    </span>
                    {cat.adjustment !== 0 && (
                      <span
                        className={`ml-2 text-xs ${
                          cat.adjustment > 0 ? 'text-rouge-400' : 'text-green-400'
                        }`}
                      >
                        ({cat.adjustment > 0 ? '+' : ''}{cat.adjustment}%)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="outline" onClick={handleBackToSimulator}>
            <ArrowLeft className="w-5 h-5" />
            Modifier mon budget
          </Button>
          <Button variant="secondary" onClick={handleRestart}>
            <RefreshCw className="w-5 h-5" />
            Recommencer
          </Button>
          <Button>
            <Share2 className="w-5 h-5" />
            Partager mes résultats
          </Button>
        </div>
      </div>
    </div>
  )
}
