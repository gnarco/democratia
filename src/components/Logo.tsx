'use client'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  className?: string
}

const sizes = {
  sm: { icon: 32, text: 'text-lg' },
  md: { icon: 40, text: 'text-xl' },
  lg: { icon: 56, text: 'text-2xl' },
  xl: { icon: 72, text: 'text-3xl' },
}

/**
 * Logo DEMOCRAT-IA - Version clarifiée
 * Fusion de trois concepts :
 * - Justice : balance stylisée
 * - Savoir humain : livre/pages de connaissance
 * - IA : réseau neuronal / connexions digitales
 *
 * Design simplifié et plus lisible :
 * - Balance centrale claire
 * - Plateaux en forme de livres ouverts
 * - Nœuds de réseau neuronal distincts
 */
export function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const { icon, text } = sizes[size]

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className="rounded-xl bg-gradient-to-br from-bleu-500 via-bleu-600 to-bleu-700 flex items-center justify-center p-1.5 shadow-lg shadow-bleu-500/20"
        style={{ width: icon, height: icon }}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Pilier central de la balance - trait épais et net */}
          <path
            d="M24 6 L24 38"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Base en forme de livre ouvert */}
          <path
            d="M15 42 L24 36 L33 42"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Pages du livre (base) */}
          <path
            d="M17 41 L24 37 L31 41"
            stroke="white"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.5"
          />

          {/* Barre horizontale de la balance - épaisse et claire */}
          <path
            d="M6 14 L42 14"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Nœud central IA - bien visible */}
          <circle cx="24" cy="14" r="4" fill="white" />
          <circle cx="24" cy="14" r="2" fill="#3B82F6" />
          {/* Lueur autour du nœud central */}
          <circle cx="24" cy="14" r="5.5" stroke="white" strokeWidth="0.5" opacity="0.4" />

          {/* === Plateau gauche === */}
          <g>
            {/* Câbles de suspension */}
            <path d="M10 14 L10 22" stroke="white" strokeWidth="2" strokeLinecap="round" />

            {/* Livre ouvert comme plateau */}
            <path
              d="M4 22 L10 26 L10 32 L4 28 Z"
              fill="white"
              opacity="0.95"
            />
            <path
              d="M10 26 L16 22 L16 28 L10 32 Z"
              fill="white"
              opacity="0.85"
            />
            {/* Lignes du livre (savoir) */}
            <path d="M5 24 L9 27" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />
            <path d="M5 26 L9 29" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />
            <path d="M11 27 L15 24" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />
            <path d="M11 29 L15 26" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />

            {/* Nœud IA sur le câble */}
            <circle cx="10" cy="18" r="2" fill="white" />
            <circle cx="10" cy="18" r="0.8" fill="#3B82F6" />
          </g>

          {/* === Plateau droit === */}
          <g>
            {/* Câbles de suspension */}
            <path d="M38 14 L38 22" stroke="white" strokeWidth="2" strokeLinecap="round" />

            {/* Livre ouvert comme plateau */}
            <path
              d="M32 22 L38 26 L38 32 L32 28 Z"
              fill="white"
              opacity="0.85"
            />
            <path
              d="M38 26 L44 22 L44 28 L38 32 Z"
              fill="white"
              opacity="0.95"
            />
            {/* Lignes du livre (savoir) */}
            <path d="M33 24 L37 27" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />
            <path d="M33 26 L37 29" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />
            <path d="M39 27 L43 24" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />
            <path d="M39 29 L43 26" stroke="#3B82F6" strokeWidth="0.8" opacity="0.5" />

            {/* Nœud IA sur le câble */}
            <circle cx="38" cy="18" r="2" fill="white" />
            <circle cx="38" cy="18" r="0.8" fill="#3B82F6" />
          </g>

          {/* Connexions réseau neuronal (subtiles) */}
          <g opacity="0.3">
            <path d="M10 18 L24 14" stroke="white" strokeWidth="1" strokeDasharray="2 2" />
            <path d="M38 18 L24 14" stroke="white" strokeWidth="1" strokeDasharray="2 2" />
            <path d="M10 18 L10 26" stroke="white" strokeWidth="0.5" strokeDasharray="1 1" />
            <path d="M38 18 L38 26" stroke="white" strokeWidth="0.5" strokeDasharray="1 1" />
          </g>

          {/* Petits nœuds supplémentaires pour le réseau */}
          <circle cx="6" cy="14" r="1.5" fill="white" opacity="0.8" />
          <circle cx="42" cy="14" r="1.5" fill="white" opacity="0.8" />
        </svg>
      </div>

      {showText && (
        <span className={`font-bold text-white tracking-tight ${text}`}>
          DEMOCRAT<span className="text-bleu-400">-IA</span>
        </span>
      )}
    </div>
  )
}

/**
 * Version minimaliste du logo pour les favicons ou espaces réduits
 */
export function LogoIcon({ size = 40 }: { size?: number }) {
  return (
    <div
      className="rounded-xl bg-gradient-to-br from-bleu-500 via-bleu-600 to-bleu-700 flex items-center justify-center p-1 shadow-lg shadow-bleu-500/20"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Pilier central */}
        <path d="M16 4 L16 26" stroke="white" strokeWidth="2.5" strokeLinecap="round" />

        {/* Base livre */}
        <path d="M11 29 L16 25 L21 29" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Barre horizontale */}
        <path d="M4 10 L28 10" stroke="white" strokeWidth="2" strokeLinecap="round" />

        {/* Nœud central IA */}
        <circle cx="16" cy="10" r="3" fill="white" />
        <circle cx="16" cy="10" r="1.5" fill="#3B82F6" />

        {/* Plateaux livres simplifiés */}
        <path d="M4 10 L4 14 L8 17 L8 13 Z" fill="white" opacity="0.9" />
        <path d="M8 13 L8 17 L12 14 L12 10 Z" fill="white" opacity="0.8" />

        <path d="M20 10 L20 14 L24 17 L24 13 Z" fill="white" opacity="0.8" />
        <path d="M24 13 L24 17 L28 14 L28 10 Z" fill="white" opacity="0.9" />

        {/* Nœuds IA */}
        <circle cx="8" cy="12" r="1.5" fill="white" />
        <circle cx="24" cy="12" r="1.5" fill="white" />
      </svg>
    </div>
  )
}
