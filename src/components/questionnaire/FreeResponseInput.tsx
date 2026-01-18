'use client'

import { useState } from 'react'
import { PenLine, Sparkles, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { type Question } from '@/constants/questions'

interface FreeResponseInputProps {
  question: Question
  onAnalyzed: (analysis: AnalyzedResponseData) => void
  disabled?: boolean
}

export interface AnalyzedResponseData {
  interpretation: string
  resume: string
  positionSpectre: {
    redistribution?: number
    interventionEtat?: number
    ecologie?: number
    liberalisme?: number
    solidarite?: number
  }
  impacts: {
    type: 'revenu' | 'depense'
    category: string
    direction: 'increase' | 'decrease'
    magnitude: number
    justification: string
  }[]
  confidence: number
  horseSujet: boolean
  messageHorsSujet?: string
  originalText: string
}

export function FreeResponseInput({ question, onAnalyzed, disabled }: FreeResponseInputProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [text, setText] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!text.trim() || text.length < 10) {
      setError('Votre réponse doit contenir au moins 10 caractères.')
      return
    }

    setIsAnalyzing(true)
    setError(null)

    try {
      const response = await fetch('/api/analyze-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userResponse: text,
          question,
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de l\'analyse')
      }

      const analysis = await response.json()

      if (analysis.horseSujet) {
        setError(analysis.messageHorsSujet || 'Votre réponse semble hors sujet. Essayez de reformuler.')
        return
      }

      // Passer l'analyse au parent avec le texte original
      onAnalyzed({
        ...analysis,
        originalText: text,
      })

    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.')
      console.error(err)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="mt-4">
      {/* Toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between p-3 rounded-xl
          border border-dashed transition-all
          ${isExpanded
            ? 'border-bleu-500 bg-bleu-500/10'
            : 'border-slate-600 hover:border-slate-500 bg-slate-800/30'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <div className="flex items-center gap-2 text-slate-300">
          <PenLine className="w-4 h-4" />
          <span className="text-sm">Écrire ma propre réponse</span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {/* Expanded input area */}
      {isExpanded && (
        <div className="mt-3 animate-fade-in">
          <div className="relative">
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                setError(null)
              }}
              placeholder="Exprimez librement votre position sur cette question. L'IA analysera votre réponse pour en déduire les implications budgétaires..."
              rows={4}
              className={`
                w-full p-4 rounded-xl resize-none
                bg-slate-700/50 border transition-colors
                text-white placeholder-slate-500
                focus:outline-none focus:ring-2 focus:ring-bleu-500/50
                ${error ? 'border-red-500' : 'border-slate-600'}
              `}
              disabled={isAnalyzing}
            />

            {/* Character count */}
            <div className="absolute bottom-3 right-3 text-xs text-slate-500">
              {text.length} / 500
            </div>
          </div>

          {/* Error message */}
          {error && (
            <p className="mt-2 text-sm text-red-400">{error}</p>
          )}

          {/* Analyze button */}
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || text.length < 10}
            className={`
              mt-3 w-full flex items-center justify-center gap-2 p-3 rounded-xl
              font-medium transition-all
              ${isAnalyzing || text.length < 10
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-bleu-600 to-purple-600 hover:from-bleu-500 hover:to-purple-500 text-white'
              }
            `}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyse en cours...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Analyser ma réponse avec l'IA
              </>
            )}
          </button>

          {/* Helper text */}
          <p className="mt-2 text-xs text-slate-500 text-center">
            L'IA reformulera votre réponse et vous demandera validation avant de l'intégrer
          </p>
        </div>
      )}
    </div>
  )
}
