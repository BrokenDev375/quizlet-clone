import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { BRAND } from '@/lib/brand'

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - Tự học ngoại ngữ`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  metadataBase: new URL('https://quizlet-clone-beta.vercel.app'),
  openGraph: { title: BRAND.name, description: BRAND.description, locale: 'vi_VN', type: 'website', images: [{ url: '/yuban-social.png', width: 1200, height: 630, alt: BRAND.name }] },
  twitter: { card: 'summary_large_image', title: BRAND.name, description: BRAND.description, images: ['/yuban-social.png'] },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-brand-500 selection:text-white">
        <Navbar />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
