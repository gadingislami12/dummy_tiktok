import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { CartProvider } from '@/hooks/use-cart'
import Navigation from '@/components/Navigation'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Mini TikTok Shop | Social Commerce Experience',
  description: 'A responsive TikTok-inspired video shopping application. Browse feeds, view linked products, and shop immediately.',
  metadataBase: new URL('http://localhost:3000'),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
      style={{ colorScheme: 'dark' }}
    >
      <body className="min-h-full bg-[#010101] text-zinc-100 flex flex-col antialiased">
        <CartProvider>
          <div className="flex flex-col flex-1 min-h-screen">
            <Navigation />
            <main className="flex-1 md:pl-64 pb-16 md:pb-0 min-h-screen">
              {children}
            </main>
          </div>
          <Toaster position="top-center" theme="dark" richColors closeButton />
        </CartProvider>
      </body>
    </html>
  )
}
