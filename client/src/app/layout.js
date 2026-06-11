import './globals.css';
import EnvCheck from '@/components/EnvCheck';
import { AuthProvider } from '@/context/AuthContext';
import { LangProvider } from '@/context/LangContext';
import { ThemeProvider } from '@/context/ThemeContext';

export const metadata = {
  title: 'Althea Systems',
  description: 'Medical Equipment E-commerce',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning={true} data-theme="dark">
      <body suppressHydrationWarning={true}>
        <ThemeProvider>
          <LangProvider>
            <AuthProvider>
              <EnvCheck />
              {children}
            </AuthProvider>
          </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
