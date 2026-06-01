import './globals.css';
import { CartProvider } from '@/context/CartContext';
import EnvCheck from '@/components/EnvCheck';
import Header from '@/components/Header';

export const metadata = {
  title: 'Althea Systems',
  description: 'Medical Equipment E-commerce',
}

import { AuthProvider } from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { ViewHistoryProvider } from '@/context/ViewHistoryContext';
import { LangProvider } from '@/context/LangContext';
import ChatWidget from '@/components/ChatWidget';
import Footer from '@/components/Footer';
import ProgressBar from '@/components/ProgressBar';
import SpeechReader from '@/components/SpeechReader';
import { Suspense } from 'react';

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning={true}>
      <body suppressHydrationWarning={true}>
        <LangProvider>
        <AuthProvider>
          <WishlistProvider>
            <ViewHistoryProvider>
              <CartProvider>
                <a href="#main-content" className="skip-to-content">
                  Aller au contenu principal
                </a>
                <EnvCheck />
                <Header />
                <main id="main-content">
                  {children}
                </main>
                <Suspense fallback={null}>
                  <ProgressBar />
                </Suspense>
                <SpeechReader />
                <Footer />
                <ChatWidget />
              </CartProvider>
            </ViewHistoryProvider>
          </WishlistProvider>
        </AuthProvider>
        </LangProvider>
      </body>
    </html>
  )
}
