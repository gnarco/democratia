'use client'

import { X, Check, RefreshCw, MessageSquare, TrendingUp, TrendingDown, Brain, AlertCircle } from 'lucide-react'
import { type AnalyzedResponseData } from './FreeResponseInput'
import { Button } from '@/components/ui'

interface ResponseValidationModalProps {
  isOpen: boolean
  analysis: AnalyzedResponseData | null
  onValidate: () => void
  onReject: () => void
  onClose: () => void
}

// Mapping des catégories pour l'affichage
const categoryLabels: Record<string, string> = {
  tva: 'TVA',
  impot_revenu: 'Impôt sur le revenu',
  impot_societes: 'Impôt sur les sociétés',
  ticpe: 'Taxes sur les carburants',
  autres_recettes: 'Autres recettes',
  charge_dette: 'Charge de la dette',
  regalien: 'Fonctions régaliennes',
  social: 'Protection sociale',
  education: 'Éducation',
  sante: 'Santé',
  ecologie: 'Écologie',
  autres: 'Autres dépenses',
}

// Mapping des axes idéologiques
const ideologyLabels: Record<string, { label: string; negative: string; positive: string }> = {
  redistribution: {
    label: 'Redistribution',
    negative: 'Récompense du mérite',
    positive: 'Partage des richesses'
  },
  interventionEtat: {
    label: 'Rôle de l\'État',
    negative: 'État minimal',
    positive: 'État interventionniste'
  },
  ecologie: {
    label: 'Écologie',
    negative: 'Priorité économie',
    positive: 'Priorité environnement'
  },
  liberalisme: {
    label: 'Économie',
    negative: 'Économie régulée',
    positive: 'Libre marché'
  },
  solidarite: {
    label: 'Solidarité',
    negative: 'Responsabilité individuelle',
    positive: 'Solidarité collective'
  }
}

export function ResponseValidationModal({
  isOpen,
  analysis,
  onValidate,
  onReject,
  onClose,
}: ResponseValidationModalProps) {
  if (!isOpen || !analysis) return null

  const hasImpacts = analysis.impacts.length > 0
  const hasIdeology = Object.values(analysis.positionSpectre).some(v => v !== undefined && v !== null)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-800/95 backdrop-blur-sm border-b border-slate-700 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-purple-400 text-sm font-medium mb-1">
                <Brain className="w-4 h-4" />
                Analyse de votre réponse
              </div>
              <h2 className="text-xl font-bold text-white">Vérifiez l'interprétation</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {/* Réponse originale */}
          <section>
            <h3 className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Votre réponse
            </h3>
            <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-700">
              <p className="text-slate-300 text-sm italic">"{analysis.originalText}"</p>
            </div>
          </section>

          {/* Interprétation IA */}
          <section>
            <h3 className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Ce que l'IA a compris
            </h3>
            <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/30">
              <p className="text-white leading-relaxed">{analysis.interpretation}</p>
            </div>

            {/* Niveau de confiance */}
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    analysis.confidence > 70
                      ? 'bg-green-500'
                      : analysis.confidence > 40
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  }`}
                  style={{ width: `${analysis.confidence}%` }}
                />
              </div>
              <span className="text-xs text-slate-400">
                Confiance : {analysis.confidence}%
              </span>
            </div>

            {analysis.confidence < 60 && (
              <div className="mt-2 flex items-start gap-2 text-yellow-400 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>L'analyse a un niveau de confiance modéré. Vérifiez bien que l'interprétation correspond à votre pensée.</span>
              </div>
            )}
          </section>

          {/* Position idéologique */}
          {hasIdeology && (
            <section>
              <h3 className="text-sm font-medium text-slate-400 mb-3">Votre positionnement</h3>
              <div className="space-y-3">
                {Object.entries(analysis.positionSpectre).map(([key, value]) => {
                  if (value === undefined || value === null) return null
                  const config = ideologyLabels[key]
                  if (!config) return null

                  const percentage = ((value + 100) / 200) * 100

                  return (
                    <div key={key}>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>{config.negative}</span>
                        <span className="text-slate-300 font-medium">{config.label}</span>
                        <span>{config.positive}</span>
                      </div>
                      <div className="relative h-2 bg-slate-700 rounded-full">
                        {/* Marqueur central */}
                        <div className="absolute left-1/2 top-0 w-px h-2 bg-slate-500" />
                        {/* Position */}
                        <div
                          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-bleu-500 border-2 border-white shadow-lg transition-all"
                          style={{ left: `calc(${percentage}% - 6px)` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Impacts budgétaires */}
          {hasImpacts && (
            <section>
              <h3 className="text-sm font-medium text-slate-400 mb-3">Impacts sur le budget</h3>
              <div className="space-y-2">
                {analysis.impacts.map((impact, index) => (
                  <div
                    key={index}
                    className={`
                      p-3 rounded-lg border
                      ${impact.direction === 'increase'
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-red-500/10 border-red-500/30'
                      }
                    `}
                  >
                    <div className="flex items-center gap-2">
                      {impact.direction === 'increase' ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                      <span className="font-medium text-white">
                        {categoryLabels[impact.category] || impact.category}
                      </span>
                      <span className={`text-sm ${
                        impact.direction === 'increase' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {impact.direction === 'increase' ? '+' : '-'}{Math.abs(impact.magnitude)}%
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">
                      {impact.justification}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer avec actions */}
        <div className="sticky bottom-0 bg-slate-800/95 backdrop-blur-sm border-t border-slate-700 p-4">
          <p className="text-sm text-slate-400 text-center mb-4">
            Cette interprétation correspond-elle à votre pensée ?
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onReject}
              className="flex-1"
            >
              <RefreshCw className="w-4 h-4" />
              Reformuler
            </Button>
            <Button
              onClick={onValidate}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400"
            >
              <Check className="w-4 h-4" />
              Valider cette interprétation
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
