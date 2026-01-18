'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ArrowRight, ArrowLeft, Shield, BookOpen, HelpCircle } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ui'
import { ConceptHighlight, ValueDeepDive } from '@/components/pedagogy'
import { VISIBLE_VALUES } from '@/constants/values'

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [acceptedValues, setAcceptedValues] = useState<number[]>([])
  const [loading, setLoading] = useState(false)

  // État pour le système pédagogique
  const [deepDiveOpen, setDeepDiveOpen] = useState(false)
  const [highlightedConcept, setHighlightedConcept] = useState<string | undefined>()

  const totalSteps = VISIBLE_VALUES.length
  const currentValue = VISIBLE_VALUES[currentStep]
  const isLastStep = currentStep === totalSteps - 1
  const allAccepted = acceptedValues.length === totalSteps

  const handleAccept = () => {
    if (!acceptedValues.includes(currentValue.id)) {
      setAcceptedValues([...acceptedValues, currentValue.id])
    }
    if (!isLastStep) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = async () => {
    if (!allAccepted) return

    setLoading(true)
    try {
      // Sauvegarder les valeurs acceptées en base de données
      const response = await fetch('/api/user-values', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acceptedValueIds: acceptedValues }),
      })

      if (!response.ok) {
        console.error('Erreur lors de la sauvegarde des valeurs')
      }
    } catch (error) {
      console.error('Erreur:', error)
    }

    router.push('/questionnaire')
  }

  // Ouvre le modal d'approfondissement sur un concept spécifique
  const handleConceptClick = (terme: string) => {
    setHighlightedConcept(terme)
    setDeepDiveOpen(true)
  }

  // Ouvre le modal d'approfondissement général
  const handleDeepDive = () => {
    setHighlightedConcept(undefined)
    setDeepDiveOpen(true)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-bleu-600/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-bleu-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Nos valeurs fondamentales</h1>
          <p className="mt-2 text-slate-400">
            Pour rejoindre DEMOCRAT-IA, vous devez accepter ces {totalSteps} principes fondamentaux.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            <HelpCircle className="w-4 h-4 inline mr-1" />
            Survolez les termes soulignés pour comprendre leur signification
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Valeur {currentStep + 1} sur {totalSteps}</span>
            <span>{acceptedValues.length} acceptée(s)</span>
          </div>
          <Progress
            value={currentStep + 1}
            max={totalSteps}
            size="md"
            color={acceptedValues.includes(currentValue.id) ? 'green' : 'blue'}
          />
        </div>

        {/* Value Card */}
        <Card className="mb-4" padding="lg">
          <div className="flex items-start gap-4">
            <div
              className={`
                w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0
                ${acceptedValues.includes(currentValue.id)
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-slate-700 text-slate-400'
                }
              `}
            >
              {acceptedValues.includes(currentValue.id) ? (
                <Check className="w-6 h-6" />
              ) : (
                <span className="text-lg font-bold">{currentValue.ordre}</span>
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-white mb-3">
                {currentValue.titre}
              </h2>
              <p className="text-slate-300 leading-relaxed">
                <ConceptHighlight
                  text={currentValue.description}
                  value={currentValue}
                  onConceptClick={handleConceptClick}
                />
              </p>
            </div>
          </div>
        </Card>

        {/* Bouton En savoir plus */}
        <button
          onClick={handleDeepDive}
          className="w-full mb-6 py-3 px-4 rounded-xl border border-slate-700
                     bg-slate-800/50 hover:bg-slate-700/50
                     flex items-center justify-center gap-2
                     text-slate-300 hover:text-white
                     transition-all group"
        >
          <BookOpen className="w-5 h-5 text-bleu-400 group-hover:text-bleu-300" />
          <span>Approfondir cette valeur</span>
          <ArrowRight className="w-4 h-4 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
        </button>

        {/* Navigation */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="flex-1"
          >
            <ArrowLeft className="w-5 h-5" />
            Précédent
          </Button>

          {isLastStep && allAccepted ? (
            <Button
              onClick={handleComplete}
              loading={loading}
              className="flex-1"
            >
              Continuer vers le questionnaire
              <ArrowRight className="w-5 h-5" />
            </Button>
          ) : (
            <Button
              onClick={handleAccept}
              className="flex-1"
            >
              {acceptedValues.includes(currentValue.id) ? 'Suivant' : 'J\'accepte'}
              <ArrowRight className="w-5 h-5" />
            </Button>
          )}
        </div>

        {/* Summary */}
        <div className="mt-8 grid grid-cols-7 gap-2">
          {VISIBLE_VALUES.map((value, index) => (
            <button
              key={value.id}
              onClick={() => setCurrentStep(index)}
              className={`
                h-2 rounded-full transition-all
                ${index === currentStep ? 'bg-bleu-500' : ''}
                ${acceptedValues.includes(value.id) ? 'bg-green-500' : 'bg-slate-600'}
              `}
              title={value.titre}
            />
          ))}
        </div>

        {/* Légende */}
        <div className="mt-4 flex justify-center gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-600" />
            <span>À accepter</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-bleu-500" />
            <span>En cours</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Acceptée</span>
          </div>
        </div>
      </div>

      {/* Modal d'approfondissement */}
      <ValueDeepDive
        value={currentValue}
        isOpen={deepDiveOpen}
        onClose={() => setDeepDiveOpen(false)}
        highlightedConcept={highlightedConcept}
      />
    </div>
  )
}
