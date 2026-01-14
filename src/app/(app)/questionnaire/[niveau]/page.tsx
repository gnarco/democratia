'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowRight, ArrowLeft, Info, BarChart3 } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ui'
import {
  getQuestionsByLevel,
  type Question,
  type QuestionLevel,
  type QuestionOption,
} from '@/constants/questions'

interface UserResponse {
  questionId: string
  selectedOption: number
  optionData: QuestionOption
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

  useEffect(() => {
    const q = getQuestionsByLevel(niveau)
    setQuestions(q)
  }, [niveau])

  const currentQuestion = questions[currentIndex]
  const isLastQuestion = currentIndex === questions.length - 1
  const progress = ((currentIndex + 1) / questions.length) * 100

  const handleNext = () => {
    if (selectedOption === null || !currentQuestion) return

    // Save response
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

    if (isLastQuestion) {
      // Navigate to budget simulator with responses
      // For now, we'll store in sessionStorage
      sessionStorage.setItem(
        'questionnaire_responses',
        JSON.stringify([...responses, response])
      )
      router.push('/simulateur')
    } else {
      setCurrentIndex(currentIndex + 1)
      setSelectedOption(null)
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
      setSelectedOption(prevResponse?.selectedOption ?? null)
    }
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-slate-400">Chargement...</div>
      </div>
    )
  }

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

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => setSelectedOption(index)}
                className={`
                  w-full p-4 rounded-xl text-left transition-all
                  border-2
                  ${selectedOption === index
                    ? 'bg-bleu-600/20 border-bleu-500 text-white'
                    : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500'
                  }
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
            disabled={selectedOption === null}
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
    </div>
  )
}
