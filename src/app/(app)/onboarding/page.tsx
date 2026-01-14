'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ArrowRight, ArrowLeft, Shield } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ui'
import { FUNDAMENTAL_VALUES } from '@/constants/values'

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [acceptedValues, setAcceptedValues] = useState<number[]>([])
  const [loading, setLoading] = useState(false)

  const totalSteps = FUNDAMENTAL_VALUES.length
  const currentValue = FUNDAMENTAL_VALUES[currentStep]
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
        <Card className="mb-6" padding="lg">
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
                {currentValue.description}
              </p>
            </div>
          </div>
        </Card>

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
          {FUNDAMENTAL_VALUES.map((value, index) => (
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
      </div>
    </div>
  )
}
