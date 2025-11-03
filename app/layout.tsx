import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FuelMix Pro | Buch Sistemas',
  description: 'Calculadora profissional de mistura de combustível E85 para preparação automotiva',
  keywords: ['E85', 'etanol', 'gasolina', 'preparação', 'mistura combustível', 'performance'],
  authors: [{ name: 'Buch Sistemas' }],
  openGraph: {
    title: 'FuelMix Pro | Buch Sistemas',
    description: 'Calcule a mistura perfeita de combustível para seu carro preparado',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className="scroll-smooth">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100 dark:from-gray-900 dark:via-blue-950 dark:to-gray-900">
          {children}
        </div>
      </body>
    </html>
  )
}
