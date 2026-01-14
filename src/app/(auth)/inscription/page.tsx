'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, User, ArrowRight, Check } from 'lucide-react'
import { Button, Input, Card } from '@/components/ui'
import { createClient } from '@/lib/supabase/client'

export default function InscriptionPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptGDPR, setAcceptGDPR] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    if (!acceptGDPR) {
      setError('Vous devez accepter la politique de confidentialité')
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            gdpr_consent_date: new Date().toISOString(),
            gdpr_consent_version: '1.0',
          },
        },
      })

      if (error) {
        if (error.message.includes('already registered')) {
          setError('Cet email est déjà utilisé')
        } else {
          setError(error.message)
        }
        return
      }

      setSuccess(true)
    } catch {
      setError('Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="w-full max-w-md text-center" padding="lg">
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 text-green-400" />
        </div>
        <h1 className="text-2xl font-bold text-white">Inscription réussie !</h1>
        <p className="mt-4 text-slate-400">
          Un email de confirmation vous a été envoyé à <strong className="text-white">{email}</strong>.
          Cliquez sur le lien pour activer votre compte.
        </p>
        <Button
          onClick={() => router.push('/connexion')}
          className="mt-8"
          fullWidth
        >
          Aller à la connexion
        </Button>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md" padding="lg">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white">Créer un compte</h1>
        <p className="mt-2 text-slate-400">
          Rejoignez la plateforme citoyenne
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <Input
              type="email"
              placeholder="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="pl-11"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <Input
              type="password"
              placeholder="Mot de passe (min. 6 caractères)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="pl-11"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <Input
              type="password"
              placeholder="Confirmer le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="pl-11"
            />
          </div>
        </div>

        {/* GDPR Consent */}
        <label className="flex items-start gap-3 cursor-pointer">
          <div className="relative flex-shrink-0 mt-0.5">
            <input
              type="checkbox"
              checked={acceptGDPR}
              onChange={(e) => setAcceptGDPR(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-5 h-5 rounded border-2 transition-colors ${
                acceptGDPR
                  ? 'bg-bleu-600 border-bleu-600'
                  : 'border-slate-500 bg-transparent'
              }`}
            >
              {acceptGDPR && <Check className="w-4 h-4 text-white" />}
            </div>
          </div>
          <span className="text-sm text-slate-300">
            J&apos;accepte la{' '}
            <Link href="/confidentialite" className="text-bleu-400 hover:underline">
              politique de confidentialité
            </Link>{' '}
            et le traitement de mes données personnelles conformément au RGPD.
          </span>
        </label>

        {error && (
          <div className="p-3 bg-rouge-500/10 border border-rouge-500/30 rounded-lg">
            <p className="text-sm text-rouge-400">{error}</p>
          </div>
        )}

        <Button type="submit" fullWidth loading={loading} size="lg">
          Créer mon compte
          <ArrowRight className="w-5 h-5" />
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-slate-400 text-sm">
          Déjà un compte ?{' '}
          <Link href="/connexion" className="text-bleu-400 hover:text-bleu-300 font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </Card>
  )
}
