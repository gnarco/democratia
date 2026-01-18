'use client'

import { useState } from 'react'
import {
  X,
  BookOpen,
  Lightbulb,
  CheckCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  HelpCircle
} from 'lucide-react'
import { FundamentalValue, ConceptDefinition } from '@/constants/values'

interface ValueDeepDiveProps {
  value: FundamentalValue
  isOpen: boolean
  onClose: () => void
  highlightedConcept?: string
}

/**
 * Modal d'approfondissement pédagogique d'une valeur fondamentale
 * Inspiré des meilleures pratiques de pédagogie numérique
 */
export function ValueDeepDive({ value, isOpen, onClose, highlightedConcept }: ValueDeepDiveProps) {
  const [expandedConcepts, setExpandedConcepts] = useState<string[]>(
    highlightedConcept ? [highlightedConcept] : []
  )

  const toggleConcept = (terme: string) => {
    setExpandedConcepts(prev =>
      prev.includes(terme)
        ? prev.filter(t => t !== terme)
        : [...prev, terme]
    )
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-800/95 backdrop-blur-sm border-b border-slate-700 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-bleu-400 text-sm font-medium mb-1">
                <BookOpen className="w-4 h-4" />
                Approfondir
              </div>
              <h2 className="text-2xl font-bold text-white">{value.titre}</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Explication approfondie */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-bleu-500/20 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-bleu-400" />
              </div>
              Comprendre en profondeur
            </h3>
            <p className="text-slate-300 leading-relaxed text-base">
              {value.explicationApprofondie}
            </p>
          </section>

          {/* Pourquoi c'est important */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-amber-400" />
              </div>
              Pourquoi c'est important ?
            </h3>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <p className="text-slate-300 leading-relaxed">
                {value.pourquoiImportant}
              </p>
            </div>
          </section>

          {/* Concepts clés - accordéon */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                <HelpCircle className="w-4 h-4 text-purple-400" />
              </div>
              Concepts clés à comprendre
            </h3>
            <div className="space-y-2">
              {value.conceptsCles.map((concept) => (
                <ConceptAccordion
                  key={concept.terme}
                  concept={concept}
                  isExpanded={expandedConcepts.includes(concept.terme)}
                  onToggle={() => toggleConcept(concept.terme)}
                  isHighlighted={highlightedConcept === concept.terme}
                />
              ))}
            </div>
          </section>

          {/* Exemples concrets */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-400" />
              </div>
              Exemples concrets
            </h3>
            <ul className="space-y-3">
              {value.exemplesConcrets.map((exemple, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-400 text-xs font-bold">{index + 1}</span>
                  </div>
                  <span className="text-slate-300">{exemple}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Source */}
          {value.sourceReference && (
            <section className="border-t border-slate-700 pt-6">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <ExternalLink className="w-4 h-4" />
                <span>Source :</span>
                {value.sourceReference.url ? (
                  <a
                    href={value.sourceReference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-bleu-400 hover:text-bleu-300 hover:underline transition-colors"
                  >
                    {value.sourceReference.titre}
                  </a>
                ) : (
                  <span className="text-slate-300">{value.sourceReference.titre}</span>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-slate-800/95 backdrop-blur-sm border-t border-slate-700 p-4">
          <button
            onClick={onClose}
            className="w-full py-3 px-4 bg-bleu-600 hover:bg-bleu-500 text-white font-medium rounded-xl transition-colors"
          >
            J'ai compris
          </button>
        </div>
      </div>
    </div>
  )
}

// Sous-composant pour l'accordéon des concepts
function ConceptAccordion({
  concept,
  isExpanded,
  onToggle,
  isHighlighted,
}: {
  concept: ConceptDefinition
  isExpanded: boolean
  onToggle: () => void
  isHighlighted: boolean
}) {
  return (
    <div
      className={`
        rounded-xl border transition-all
        ${isHighlighted
          ? 'border-bleu-500 bg-bleu-500/10'
          : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
        }
      `}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <span className={`font-medium ${isHighlighted ? 'text-bleu-300' : 'text-white'}`}>
          {concept.terme}
        </span>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 animate-fade-in">
          <p className="text-slate-300 leading-relaxed">
            {concept.definition}
          </p>
          {concept.exemple && (
            <div className="bg-slate-900/50 rounded-lg p-3 border-l-2 border-bleu-500">
              <p className="text-sm text-slate-400">
                <span className="text-bleu-400 font-medium">Exemple : </span>
                {concept.exemple}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
