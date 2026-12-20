import { DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import ThemeProvider from '@/contexts/ThemeContext.jsx';
import Header from '@/components/layout/Header.jsx';
import Footer from '@/components/layout/Footer.jsx';
import DisclaimerBanner from '@/components/layout/DisclaimerBanner.jsx';
import GlobalBackButton from '@/components/layout/GlobalBackButton.jsx';
import NextAuthProvider from '@/providers/NextAuthProvider.jsx';
import { Toaster } from 'react-hot-toast';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata = {
  title: 'Travel Router — Compare Flights & Weekly Fare Savings',
  description: 'Compare domestic Nigerian and international flights and see how much you save booking today versus later in the week.',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-ink-bg text-ink-primary antialiased">
        <NextAuthProvider>
          <ThemeProvider>
            <div className="flex flex-col min-h-screen relative z-0">
              <DisclaimerBanner />
              <Header />
              <GlobalBackButton />
              <main className="flex-grow">{children}</main>
              <Footer />
              <Toaster
                position="bottom-center"
                toastOptions={{
                  style: {
                    background: '#1a1e28',
                    color: '#eef0f5',
                    border: '1px solid rgba(238, 240, 245, 0.08)',
                    borderRadius: '10px',
                    fontSize: '14px',
                  },
                }}
              />
            </div>
          </ThemeProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}