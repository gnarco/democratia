'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, HelpCircle, ArrowRight } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { QUESTION_LEVELS, type QuestionLevel } from '@/constants/questions'

export default function QuestionnairePage() {
  const router = useRouter()
  const [selectedLevel, setSelectedLevel] = useState<QuestionLevel | null>(null)

  const handleStart = () => {
    if (selectedLevel) {
      router.push(`/questionnaire/${selectedLevel}`)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-full bg-bleu-600/20 flex items-center justify-center mx-auto mb-4">
            <HelpCircle className="w-8 h-8 text-bleu-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            Quel temps souhaitez-vous investir ?
          </h1>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            Choisissez votre niveau d&apos;implication. Plus vous investissez de temps,
            plus votre profil politique sera précis et votre budget détaillé.
          </p>
        </div>

        {/* Level Cards */}
        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          {QUESTION_LEVELS.map((level) => (
            <Card
              key={level.id}
              className={`
                cursor-pointer transition-all
                ${selectedLevel === level.id
                  ? 'ring-2 ring-bleu-500 border-bleu-500'
                  : 'hover:border-slate-500'
                }
              `}
              padding="lg"
              onClick={() => setSelectedLevel(level.id)}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`
                    px-3 py-1.5 rounded-lg text-sm font-bold text-white
                    bg-gradient-to-r ${level.color}
                  `}
                >
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {level.duree}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white">{level.nom}</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    {level.questions} questions
                  </p>
                  <p className="text-sm text-slate-300 mt-3">
                    {level.description}
                  </p>
                </div>
                {selectedLevel === level.id && (
                  <div className="w-6 h-6 rounded-full bg-bleu-500 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-white" />
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Start Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleStart}
            disabled={!selectedLevel}
            size="lg"
          >
            Commencer le questionnaire
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Info */}
        <p className="text-center text-sm text-slate-500 mt-8">
          Vous pourrez toujours revenir et approfondir plus tard.
        </p>
      </div>
    </div>
  )
}
