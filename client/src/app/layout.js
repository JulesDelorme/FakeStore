import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';

export const metadata = {
  title: 'Althea Systems',
  description: 'Medical Equipment E-commerce',
}

import { AuthProvider } from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { ViewHistoryProvider } from '@/context/ViewHistoryContext';
import ChatWidget from '@/components/ChatWidget';
import Footer from '@/components/Footer';
import ProgressBar from '@/components/ProgressBar';

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning={true}>
      <body suppressHydrationWarning={true}>
        <AuthProvider>
          <WishlistProvider>
            <ViewHistoryProvider>
              <CartProvider>
                <Header />
                {children}
                <ProgressBar />
                <Footer />
                <ChatWidget />
              </CartProvider>
            </ViewHistoryProvider>
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
