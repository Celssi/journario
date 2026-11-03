import { ReactNode } from 'react';
import 'react-toastify/dist/ReactToastify.css';

import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Winky_Sans } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import Script from 'next/script';

import { ErrorHandler } from '@/components/ErrorHandler';
import { I18nProvider } from '@/components/I18nProvider';
import { PwaUpdater } from '@/components/PwaUpdater';
import { CookieConsent } from '@/components/layout/CookieConsent';
import { Footer } from '@/components/layout/Footer';
import { RouteTitle } from '@/components/layout/RouteTitle';
import { TopNav } from '@/components/layout/TopNav';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { ToastContainerWrapper } from '@/components/ui/ToastContainerWrapper';
import { ThemeProvider } from '@/context/ThemeContext';
import { ConfirmProvider } from '@/hooks/useConfirm';
import { PushNotificationProvider } from '@/hooks/usePushNotifications';
import { LANGUAGE_COOKIE, resolveRequestLanguage } from '@/i18n/language';
import { DEFAULT_TITLES, requestLanguage } from '@/i18n/serverTitle';
import { StoreProvider } from '@/providers/StoreProvider';

import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

const winkySans = Winky_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-winky-sans',
});

const baseMetadata: Metadata = {
  title: 'Journario - Journal and Task App',
  description: 'An amazing journal and task app to help you organize your thoughts and tasks',
  metadataBase: new URL('https://journario.com'),
  manifest: '/manifest.json',
  openGraph: {
    title: 'Journario - Journal and Task App',
    description: 'An amazing journal and task app to help you organize your thoughts and tasks',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Journario',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Journario - Journal and Task App',
    description: 'An amazing journal and task app to help you organize your thoughts and tasks',
    images: ['/logo.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Journario',
  },
  icons: {
    icon: [
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: [{ url: '/favicon.ico' }],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  other: {
    'msapplication-TileColor': '#0f7487',
    'msapplication-config': '/browserconfig.xml',
  },
  formatDetection: {
    telephone: false,
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const language = await requestLanguage();
  return { ...baseMetadata, title: DEFAULT_TITLES[language] };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  colorScheme: 'light dark',
  // Keep in sync with manifest.json theme_color and the --background tokens in globals.css.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0f7487' },
    { media: '(prefers-color-scheme: dark)', color: '#0c1216' },
  ],
};

const themeInitScript = `(function () {
  try {
    var settingsRaw = localStorage.getItem('journario_settings');
    var theme = null;
    if (settingsRaw) {
      try {
        var parsed = JSON.parse(settingsRaw);
        theme = parsed && parsed.theme;
      } catch (e) {}
    }

    if (theme !== 'light' && theme !== 'dark') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } else if (theme === 'system') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    var root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  } catch (e) {}
})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  const language = resolveRequestLanguage(
    cookieStore.get(LANGUAGE_COOKIE)?.value,
    headerList.get('accept-language')
  );

  return (
    <html lang={language} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${winkySans.variable} font-winky antialiased bg-slate-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 min-h-svh`}
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <PwaUpdater />
        <StoreProvider>
          <PushNotificationProvider>
            <I18nProvider initialLanguage={language}>
              <ThemeProvider>
                <ConfirmProvider>
                  <div className="flex min-h-svh flex-col pb-[max(env(safe-area-inset-bottom,0px),var(--cookie-banner-height,0px))]">
                    <ErrorHandler />
                    <RouteTitle />
                    <TopNav />
                    <main className="min-h-0 w-full flex-1">{children}</main>
                    <Footer />
                  </div>
                  <CookieConsent />
                  <ToastContainerWrapper />
                  <LoadingIndicator fullScreen />
                </ConfirmProvider>
              </ThemeProvider>
            </I18nProvider>
          </PushNotificationProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
