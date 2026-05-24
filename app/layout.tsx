import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FuelMix Pro | Buch Sistemas',
  description: 'Cockpit de mistura de combustível para carros preparados, track day e projetos turbo',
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
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  )
}
