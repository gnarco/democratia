'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowRight, ArrowLeft, Info, BarChart3 } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ui'
import {
  FreeResponseInput,
  ResponseValidationModal,
  type AnalyzedResponseData,
} from '@/components/questionnaire'
import {
  getQuestionsByLevel,
  type Question,
  type QuestionLevel,
  type QuestionOption,
} from '@/constants/questions'

interface UserResponse {
  questionId: string
  selectedOption: number | null // null si réponse libre
  optionData: QuestionOption | null
  // Données de réponse libre
  freeResponse?: {
    originalText: string
    interpretation: string
    resume: string
    impacts: AnalyzedResponseData['impacts']
    positionSpectre: AnalyzedResponseData['positionSpectre']
  }
}

export default function QuestionnaireLevelPage() {
  const router = useRouter()
  const params = useParams()
  const niveau = params.niveau as QuestionLevel

  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [responses, setResponses] = useState<UserResponse[]>([])
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [showContext, setShowContext] = useState(true)

  // État pour la réponse libre
  const [pendingAnalysis, setPendingAnalysis] = useState<AnalyzedResponseData | null>(null)
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [hasFreeResponse, setHasFreeResponse] = useState(false)

  useEffect(() => {
    const q = getQuestionsByLevel(niveau)
    setQuestions(q)
  }, [niveau])

  const currentQuestion = questions[currentIndex]
  const isLastQuestion = currentIndex === questions.length - 1
  const progress = ((currentIndex + 1) / questions.length) * 100

  // Vérifie si une réponse est sélectionnée (option ou libre validée)
  const hasValidResponse = selectedOption !== null || hasFreeResponse

  // Quand l'IA analyse une réponse libre
  const handleFreeResponseAnalyzed = (analysis: AnalyzedResponseData) => {
    setPendingAnalysis(analysis)
    setShowValidationModal(true)
  }

  // Quand l'utilisateur valide l'interprétation IA
  const handleValidateAnalysis = () => {
    if (!pendingAnalysis || !currentQuestion) return

    // Désélectionner les options classiques
    setSelectedOption(null)
    setHasFreeResponse(true)

    // Convertir l'analyse en format QuestionOption pour compatibilité
    const freeResponseOption: QuestionOption = {
      id: -1, // ID spécial pour réponse libre
      texte: pendingAnalysis.resume,
      impact: pendingAnalysis.impacts.map(imp => ({
        type: imp.type,
        category: imp.category as any,
        direction: imp.direction,
        magnitude: imp.magnitude,
      })),
      ideologicalWeight: pendingAnalysis.positionSpectre,
    }

    // Sauvegarder la réponse
    const response: UserResponse = {
      questionId: currentQuestion.id,
      selectedOption: null,
      optionData: freeResponseOption,
      freeResponse: {
        originalText: pendingAnalysis.originalText,
        interpretation: pendingAnalysis.interpretation,
        resume: pendingAnalysis.resume,
        impacts: pendingAnalysis.impacts,
        positionSpectre: pendingAnalysis.positionSpectre,
      },
    }

    const existingIndex = responses.findIndex(
      (r) => r.questionId === currentQuestion.id
    )
    if (existingIndex >= 0) {
      const newResponses = [...responses]
      newResponses[existingIndex] = response
      setResponses(newResponses)
    } else {
      setResponses([...responses, response])
    }

    setShowValidationModal(false)
    setPendingAnalysis(null)
  }

  // Quand l'utilisateur rejette l'interprétation
  const handleRejectAnalysis = () => {
    setShowValidationModal(false)
    setPendingAnalysis(null)
    // L'utilisateur peut reformuler sa réponse
  }

  // Quand l'utilisateur sélectionne une option classique
  const handleSelectOption = (index: number) => {
    setSelectedOption(index)
    setHasFreeResponse(false) // Annule toute réponse libre précédente
  }

  const handleNext = () => {
    if (!hasValidResponse || !currentQuestion) return

    // Si c'est une option classique, sauvegarder
    if (selectedOption !== null) {
      const response: UserResponse = {
        questionId: currentQuestion.id,
        selectedOption,
        optionData: currentQuestion.options[selectedOption],
      }

      const existingIndex = responses.findIndex(
        (r) => r.questionId === currentQuestion.id
      )
      if (existingIndex >= 0) {
        const newResponses = [...responses]
        newResponses[existingIndex] = response
        setResponses(newResponses)
      } else {
        setResponses([...responses, response])
      }
    }

    if (isLastQuestion) {
      // Récupérer toutes les réponses incluant la dernière
      const allResponses = selectedOption !== null
        ? [...responses.filter(r => r.questionId !== currentQuestion.id), {
            questionId: currentQuestion.id,
            selectedOption,
            optionData: currentQuestion.options[selectedOption],
          }]
        : responses

      // Navigate to budget simulator with responses
      sessionStorage.setItem(
        'questionnaire_responses',
        JSON.stringify(allResponses)
      )
      router.push('/simulateur')
    } else {
      setCurrentIndex(currentIndex + 1)
      setSelectedOption(null)
      setHasFreeResponse(false)
      setShowContext(true)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      // Restore previous selection
      const prevResponse = responses.find(
        (r) => r.questionId === questions[currentIndex - 1]?.id
      )
      if (prevResponse?.freeResponse) {
        setHasFreeResponse(true)
        setSelectedOption(null)
      } else {
        setSelectedOption(prevResponse?.selectedOption ?? null)
        setHasFreeResponse(false)
      }
    }
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-slate-400">Chargement...</div>
      </div>
    )
  }

  // Récupérer la réponse libre actuelle si elle existe
  const currentFreeResponse = responses.find(
    r => r.questionId === currentQuestion.id
  )?.freeResponse

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8">
      <div className="max-w-3xl mx-auto">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Question {currentIndex + 1} sur {questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} max={100} size="md" />
        </div>

        {/* Context Card */}
        {currentQuestion.contexteData && showContext && (
          <Card className="mb-6 bg-slate-800/50" padding="md">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-bleu-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-bleu-400">
                    {currentQuestion.contexteData.valeur}
                  </span>
                  <span className="text-slate-400 text-sm">
                    {currentQuestion.contexteData.statistique}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Source: {currentQuestion.contexteData.source} ({currentQuestion.contexteData.annee})
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Question Card */}
        <Card className="mb-6" padding="lg">
          <div className="mb-6">
            <span className="inline-block px-2 py-1 bg-slate-700 rounded text-xs text-slate-300 mb-3">
              {currentQuestion.category.replace('_', ' ').toUpperCase()}
            </span>
            <h2 className="text-xl font-semibold text-white">
              {currentQuestion.titre}
            </h2>
            <p className="text-slate-300 mt-2">
              {currentQuestion.description}
            </p>
          </div>

          {/* Options classiques */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => handleSelectOption(index)}
                className={`
                  w-full p-4 rounded-xl text-left transition-all
                  border-2
                  ${selectedOption === index
                    ? 'bg-bleu-600/20 border-bleu-500 text-white'
                    : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500'
                  }
                  ${hasFreeResponse ? 'opacity-50' : ''}
                `}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`
                      w-5 h-5 rounded-full border-2 flex-shrink-0
                      ${selectedOption === index
                        ? 'border-bleu-500 bg-bleu-500'
                        : 'border-slate-500'
                      }
                    `}
                  >
                    {selectedOption === index && (
                      <div className="w-full h-full rounded-full bg-white scale-50" />
                    )}
                  </div>
                  <span className="font-medium">{option.texte}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Affichage de la réponse libre validée */}
          {hasFreeResponse && currentFreeResponse && (
            <div className="mt-4 p-4 rounded-xl bg-purple-500/10 border-2 border-purple-500">
              <div className="flex items-center gap-2 text-purple-400 text-sm font-medium mb-2">
                <span>Ma réponse personnalisée</span>
              </div>
              <p className="text-white font-medium">{currentFreeResponse.resume}</p>
              <p className="text-slate-400 text-sm mt-1 italic">
                "{currentFreeResponse.originalText}"
              </p>
            </div>
          )}

          {/* Input réponse libre */}
          <FreeResponseInput
            question={currentQuestion}
            onAnalyzed={handleFreeResponseAnalyzed}
            disabled={selectedOption !== null}
          />
        </Card>

        {/* Navigation */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            <ArrowLeft className="w-5 h-5" />
            Précédent
          </Button>

          <Button
            onClick={handleNext}
            disabled={!hasValidResponse}
            className="flex-1"
          >
            {isLastQuestion ? (
              <>
                Voir le simulateur
                <BarChart3 className="w-5 h-5" />
              </>
            ) : (
              <>
                Suivant
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Modal de validation */}
      <ResponseValidationModal
        isOpen={showValidationModal}
        analysis={pendingAnalysis}
        onValidate={handleValidateAnalysis}
        onReject={handleRejectAnalysis}
        onClose={() => setShowValidationModal(false)}
      />
    </div>
  )
}
