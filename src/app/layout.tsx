import { ReactNode } from 'react';
import 'react-toastify/dist/ReactToastify.css';

import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import { ErrorHandler } from '@/components/ErrorHandler';
import { I18nProvider } from '@/components/I18nProvider';
import { CookieConsent } from '@/components/layout/CookieConsent';
import { Footer } from '@/components/layout/Footer';
import { TopNav } from '@/components/layout/TopNav';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { ToastContainerWrapper } from '@/components/ui/ToastContainerWrapper';
import { ThemeProvider } from '@/context/ThemeContext';
import { ConfirmProvider } from '@/hooks/useConfirm';
import { PushNotificationProvider } from '@/hooks/usePushNotifications';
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

export const metadata: Metadata = {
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
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: [{ url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' }],
    apple: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    other: [{ rel: 'mask-icon', url: '/icons/icon-192x192.png' }],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  colorScheme: 'light dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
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
              })();
            `,
          }}
        />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Journario" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css2?family=Winky+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-winky antialiased bg-white dark:bg-neutral-900 text-gray-900 dark:text-gray-100 min-h-svh`}
      >
        <StoreProvider>
          <PushNotificationProvider>
            <I18nProvider>
              <ThemeProvider>
                <ConfirmProvider>
                  <div className="flex min-h-svh flex-col pb-[max(env(safe-area-inset-bottom,0px),var(--cookie-banner-height,0px))]">
                    <ErrorHandler />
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
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
