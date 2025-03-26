'use client';

import { Scale } from 'lucide-react';

import React from 'react';

export default function TermsOfService() {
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
            <Scale className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              Journario
            </h1>
          </div>
          <h2 className="text-2xl text-gray-600 dark:text-gray-300">Terms of Service</h2>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          {/* Sections */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              1. Agreement to Terms
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              By accessing or using Journario, you agree to be bound by these Terms of Service. If
              you disagree with any part of the terms, you may not access the service.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              2. Description of Service
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              Journario provides a digital journaling and todo application that allows users to
              create, store, and manage their personal notes and tasks. The service is provided "as
              is" and may be modified or discontinued at any time.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              3. User Accounts
            </h2>
            <p className="text-gray-700 dark:text-gray-300">To use our service, you must:</p>
            <ul className="mt-4 space-y-2 text-gray-700 dark:text-gray-300">
              {[
                'Register for an account with accurate information',
                'Maintain the security of your account credentials',
                'Accept responsibility for all activities under your account',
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
              4. User Content
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              You retain all rights to any content you create or upload to Journario. By using our
              service, you grant us a license to store and display your content. We do not claim
              ownership of your content.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              5. Prohibited Activities
            </h2>
            <p className="text-gray-700 dark:text-gray-300">You agree not to:</p>
            <ul className="mt-4 space-y-2 text-gray-700 dark:text-gray-300">
              {[
                'Violate any laws or regulations',
                'Impersonate others or provide false information',
                'Interfere with the proper functioning of the service',
                'Attempt to gain unauthorized access to our systems',
                'Use the service for any illegal or unauthorized purpose',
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
              6. Termination
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We may terminate or suspend your account and access to the service immediately,
              without prior notice, for any reason, including breach of these Terms of Service.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              7. Limitation of Liability
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              Journario shall not be liable for any indirect, incidental, special, consequential, or
              punitive damages resulting from your use of or inability to use the service.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              8. Changes to Terms
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We reserve the right to modify these terms at any time. We will notify users of any
              material changes via email or through the service.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              9. Contact Us
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              If you have any questions about these Terms of Service, please contact us at:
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
