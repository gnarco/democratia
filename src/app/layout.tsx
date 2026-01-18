import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DEMOCRAT-IA | Plateforme citoyenne participative',
  description: 'Redonner une voix politique chiffrée et raisonnée aux citoyens. Construisez un budget national équilibré avec l\'aide de l\'intelligence artificielle.',
  keywords: ['démocratie', 'participation', 'budget', 'citoyenneté', 'France', 'IA'],
  authors: [{ name: 'DEMOCRAT-IA' }],
  openGraph: {
    title: 'DEMOCRAT-IA | Plateforme citoyenne participative',
    description: 'Redonner une voix politique chiffrée et raisonnée aux citoyens.',
    type: 'website',
    locale: 'fr_FR',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-slate-900 text-white min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  )
}
