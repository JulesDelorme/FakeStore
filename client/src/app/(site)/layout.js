import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import { WishlistProvider } from '@/context/WishlistContext';
import { ViewHistoryProvider } from '@/context/ViewHistoryContext';
import ChatWidget from '@/components/ChatWidget';
import Footer from '@/components/Footer';
import ProgressBar from '@/components/ProgressBar';
import SpeechReader from '@/components/SpeechReader';
import { Suspense } from 'react';

export default function SiteLayout({ children }) {
  return (
    <WishlistProvider>
      <ViewHistoryProvider>
        <CartProvider>
          <a href="#main-content" className="skip-to-content">
            Aller au contenu principal
          </a>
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
  );
}
