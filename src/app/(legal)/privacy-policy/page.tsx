'use client';

import { Shield } from 'lucide-react';

import React from 'react';

export default function PrivacyPolicy() {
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
            <Shield className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              Journario
            </h1>
          </div>
          <h2 className="text-2xl text-gray-600 dark:text-gray-300">Privacy Policy</h2>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          {/* Sections */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              1. Introduction
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              At Journario, we take your privacy seriously. This Privacy Policy explains how we
              collect, use, disclose, and safeguard your information when you use our service.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              2. Information We Collect
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We collect information that you provide directly to us, including:
            </p>
            <ul className="mt-4 space-y-2 text-gray-700 dark:text-gray-300">
              {[
                'Account information (name, email address)',
                'Profile information',
                'Content you create or share',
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
              3. How We Use Your Information
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We use the information we collect to:
            </p>
            <ul className="mt-4 space-y-2 text-gray-700 dark:text-gray-300">
              {[
                'Provide and maintain our service',
                'Improve and personalize your experience',
                'Communicate with you about updates and changes',
                'Protect against fraud and unauthorized access',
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
              4. Data Security
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We implement appropriate security measures to protect your personal information.
              However, no method of transmission over the Internet is 100% secure.
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              5. Contact Us
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              If you have any questions about this Privacy Policy, please contact us at:
            </p>
            <p className="mt-4 text-gray-700 dark:text-gray-300 pl-4">
              Email: info@esotericwitch.com
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              6. Updates to This Policy
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We may update this Privacy Policy from time to time. We will notify you of any changes
              by posting the new Privacy Policy on this page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
