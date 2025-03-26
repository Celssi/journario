'use client';

import { Cookie } from 'lucide-react';

import React from 'react';

import { Button } from '@/components/ui/Button';

const ResetCookiePreferences = () => {
  const handleReset = () => {
    localStorage.removeItem('cookieConsent');
    window.location.reload();
  };

  return (
    <div className="mt-6 flex flex-col items-start gap-4">
      <p className="text-gray-700 dark:text-gray-300">
        You can also reset your cookie preferences at any time:
      </p>
      <Button variant="outline" onClick={handleReset}>
        Reset Cookie Preferences
      </Button>
    </div>
  );
};

export default function CookiePolicy() {
  return (
    <div className="relative min-h-screen">
      {/* Background Image with Overlay */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
      </div>

      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Cookie className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              Journario
            </h1>
          </div>
          <h2 className="text-2xl text-gray-600 dark:text-gray-300">Cookie Policy</h2>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          {/* Sections */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              1. What Are Cookies
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              Cookies are small text files that are placed on your computer or mobile device when
              you visit our website. They help us provide you with a better experience by enabling
              us to monitor which pages you find useful and which you do not.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              2. How We Use Cookies
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We use cookies for the following purposes:
            </p>
            <ul className="mt-4 space-y-2 text-gray-700 dark:text-gray-300">
              {[
                'Essential cookies: Required for the website to function properly',
                'Analytics cookies: Help us understand how visitors interact with our website',
                'Preference cookies: Remember your settings and choices',
                'Authentication cookies: Keep you logged in to your account',
              ].map((item, index) => (
                <li key={index} className="pl-4">
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              3. Types of Cookies We Use
            </h2>
            <div className="space-y-4">
              {[
                {
                  title: 'Essential Cookies',
                  description:
                    'These cookies are necessary for the website to function properly. They enable core functionality such as security, network management, and accessibility.',
                },
                {
                  title: 'Analytics Cookies',
                  description:
                    'We use analytics cookies to help us understand how visitors interact with our website. This helps us improve our services and user experience.',
                },
                {
                  title: 'Preference Cookies',
                  description:
                    'These cookies remember your settings and choices to enhance your experience on our website.',
                },
              ].map((item, index) => (
                <div key={index} className="pl-4">
                  <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              4. Managing Cookies
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              You can control and/or delete cookies as you wish. You can delete all cookies that are
              already on your computer and you can set most browsers to prevent them from being
              placed. However, if you do this, you may have to manually adjust some preferences
              every time you visit a site and some services and functionalities may not work.
            </p>
            <ResetCookiePreferences />
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              5. Contact Us
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              If you have any questions about our use of cookies, please contact us at:
            </p>
            <p className="mt-4 text-gray-700 dark:text-gray-300 pl-4">
              Email: info@esotericwitch.com
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
