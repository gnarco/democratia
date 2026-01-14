import Link from 'next/link'
import { ArrowRight, Users, Brain, Scale, Shield, BarChart3, Vote } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-700">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-bleu-500 to-bleu-700 flex items-center justify-center">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">DEMOCRAT-IA</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/connexion"
              className="text-slate-300 hover:text-white transition-colors"
            >
              Connexion
            </Link>
            <Link
              href="/inscription"
              className="px-4 py-2 bg-bleu-600 hover:bg-bleu-700 text-white rounded-lg font-medium transition-colors"
            >
              Rejoindre
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Redonner une voix politique{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-bleu-400 to-bleu-600">
                chiffrée et raisonnée
              </span>{' '}
              aux citoyens
            </h1>
            <p className="mt-6 text-xl text-slate-300 leading-relaxed">
              DEMOCRAT-IA est une plateforme participative qui vous permet de construire
              un budget national équilibré, guidé par l&apos;intelligence artificielle.
              Exprimez vos valeurs, faites des choix éclairés, changez la politique.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/inscription"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-bleu-600 hover:bg-bleu-700 text-white rounded-xl font-semibold text-lg transition-all hover:scale-105"
              >
                Commencer maintenant
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#comment-ca-marche"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-semibold text-lg transition-all"
              >
                Comment ça marche ?
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '449 Md€', label: 'Budget de l\'État' },
              { value: '5+', label: 'Thématiques couvertes' },
              { value: '4', label: 'Niveaux d\'implication' },
              { value: '100%', label: 'Transparent' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-bleu-400">{stat.value}</div>
                <div className="mt-2 text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section id="comment-ca-marche" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Comment ça marche ?</h2>
            <p className="mt-4 text-xl text-slate-300">En 3 étapes simples</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: '1. Rejoignez la plateforme',
                description: 'Créez votre compte et acceptez les valeurs fondamentales de la démocratie participative.',
              },
              {
                icon: Brain,
                title: '2. Exprimez vos valeurs',
                description: 'Répondez à un questionnaire adapté à votre niveau d\'implication : de 2 minutes à 1 heure.',
              },
              {
                icon: BarChart3,
                title: '3. Construisez votre budget',
                description: 'Ajustez les recettes et dépenses de l\'État avec l\'aide de l\'IA pour atteindre l\'équilibre.',
              },
            ].map((step, i) => (
              <div key={i} className="p-8 bg-slate-700/50 rounded-2xl border border-slate-600 hover:border-bleu-500/50 transition-colors">
                <div className="w-14 h-14 rounded-xl bg-bleu-600/20 flex items-center justify-center mb-6">
                  <step.icon className="w-7 h-7 text-bleu-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                <p className="text-slate-300">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Niveaux d'implication */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Choisissez votre niveau d&apos;implication</h2>
            <p className="mt-4 text-xl text-slate-300">Du plus rapide au plus approfondi</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { time: '2 min', questions: '5 questions', title: 'Découverte', color: 'from-green-500 to-green-600' },
              { time: '10 min', questions: '25 questions', title: 'Essentiel', color: 'from-blue-500 to-blue-600' },
              { time: '30 min', questions: '75 questions', title: 'Approfondi', color: 'from-purple-500 to-purple-600' },
              { time: '60 min', questions: 'Mode expert', title: 'Expert', color: 'from-orange-500 to-orange-600' },
            ].map((level, i) => (
              <div key={i} className="p-6 bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-500 transition-all hover:scale-105">
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium text-white bg-gradient-to-r ${level.color}`}>
                  {level.time}
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">{level.title}</h3>
                <p className="mt-2 text-slate-400">{level.questions}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Nos principes fondamentaux</h2>
            <p className="mt-4 text-xl text-slate-300">Ce qui nous guide</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Users, title: 'Démocratie participative', desc: 'Chaque citoyen a le droit de participer directement aux décisions.' },
              { icon: Shield, title: 'Transparence totale', desc: 'Les données et processus sont accessibles à tous.' },
              { icon: Scale, title: 'Budget équilibré', desc: 'Comprendre les implications financières de nos choix collectifs.' },
              { icon: Users, title: 'Inclusion', desc: 'Toutes les voix comptent, sans distinction.' },
              { icon: Brain, title: 'Éducation civique', desc: 'Fournir les outils pour comprendre les enjeux.' },
              { icon: Vote, title: 'Neutralité', desc: 'Présenter les faits sans biais idéologique.' },
            ].map((value, i) => (
              <div key={i} className="p-6 bg-slate-700/30 rounded-xl border border-slate-600">
                <value.icon className="w-8 h-8 text-bleu-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{value.title}</h3>
                <p className="text-slate-400 text-sm">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Prêt à donner votre voix ?
          </h2>
          <p className="mt-4 text-xl text-slate-300">
            Rejoignez DEMOCRAT-IA et participez à la construction d&apos;un budget citoyen.
          </p>
          <Link
            href="/inscription"
            className="mt-8 inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-bleu-600 to-bleu-700 hover:from-bleu-700 hover:to-bleu-800 text-white rounded-xl font-semibold text-lg transition-all hover:scale-105"
          >
            Créer mon compte
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-700">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-bleu-500 to-bleu-700 flex items-center justify-center">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">DEMOCRAT-IA</span>
          </div>
          <div className="flex gap-6 text-slate-400 text-sm">
            <Link href="/mentions-legales" className="hover:text-white transition-colors">Mentions légales</Link>
            <Link href="/confidentialite" className="hover:text-white transition-colors">Confidentialité</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} DEMOCRAT-IA. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  )
}
