import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import './zhenda.css'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { BRAND } from '@/lib/brand'

const nunito = localFont({
  src: './nunito.ttf',
  weight: '200 1000',
  variable: '--font-nunito',
})

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - Tự học ngoại ngữ`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  metadataBase: new URL('https://quizlet-clone-beta.vercel.app'),
  openGraph: { title: BRAND.name, description: BRAND.description, locale: 'vi_VN', type: 'website', images: [{ url: '/zhenda-social.png', width: 1200, height: 630, alt: BRAND.name }] },
  twitter: { card: 'summary_large_image', title: BRAND.name, description: BRAND.description, images: ['/zhenda-social.png'] },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${nunito.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('zhenda-theme')==='dark')document.documentElement.classList.add('dark')}catch{}" }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-brand-500 selection:text-white">
        <a href="#content" className="skip-link">Đến nội dung chính</a>
        <Navbar />
        <main id="content" className="flex-1 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
