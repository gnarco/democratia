import Link from 'next/link'
import { Scale } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="p-4">
        <Link href="/" className="flex items-center gap-2 w-fit">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-bleu-500 to-bleu-700 flex items-center justify-center">
            <Scale className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">DEMOCRAT-IA</span>
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  )
}
