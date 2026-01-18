'use client'

import { ReactNode } from 'react'
import { Tooltip } from '@/components/ui/Tooltip'
import { FundamentalValue, getConceptDefinition } from '@/constants/values'

interface ConceptHighlightProps {
  text: string
  value: FundamentalValue
  onConceptClick?: (terme: string) => void
}

/**
 * Composant qui parse un texte contenant des termes entre [crochets]
 * et les affiche avec un surlignage léger + tooltip explicatif au survol
 * Style épuré et discret pour ne pas surcharger la lecture
 */
export function ConceptHighlight({ text, value, onConceptClick }: ConceptHighlightProps) {
  // Parse le texte pour trouver les termes entre crochets
  const parts: ReactNode[] = []
  let lastIndex = 0
  const regex = /\[([^\]]+)\]/g
  let match

  while ((match = regex.exec(text)) !== null) {
    // Ajouter le texte avant le match
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    const terme = match[1]
    const concept = getConceptDefinition(value, terme)

    if (concept) {
      parts.push(
        <Tooltip
          key={`${terme}-${match.index}`}
          content={
            <div className="space-y-2 max-w-xs">
              <p className="font-medium text-white">{concept.terme}</p>
              <p className="text-slate-300 text-sm leading-relaxed">{concept.definition}</p>
              {concept.exemple && (
                <p className="text-slate-400 text-xs italic border-t border-slate-700/50 pt-2 mt-2">
                  {concept.exemple}
                </p>
              )}
            </div>
          }
          position="bottom"
          maxWidth={320}
          delay={300}
        >
          <button
            onClick={() => onConceptClick?.(terme)}
            className="inline text-bleu-300/90 border-b border-dotted border-bleu-400/40
                       hover:text-bleu-200 hover:border-bleu-300/60
                       transition-colors duration-200 cursor-help"
          >
            {terme}
          </button>
        </Tooltip>
      )
    } else {
      // Si pas de définition trouvée, afficher le terme sans style particulier
      parts.push(
        <span key={`${terme}-${match.index}`}>
          {terme}
        </span>
      )
    }

    lastIndex = match.index + match[0].length
  }

  // Ajouter le reste du texte
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return <span className="leading-relaxed">{parts}</span>
}
