'use client';

import { sendPasswordResetEmail } from 'firebase/auth';
import { Key } from 'lucide-react';

import { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';

interface FirebaseAuthError {
  code: string;
  message: string;
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
      setEmail('');
    } catch (err) {
      console.error('Password reset error:', err);
      const firebaseError = err as FirebaseAuthError;
      if (firebaseError.code === 'auth/user-not-found') {
        setError(t('auth.resetPassword.errors.userNotFound'));
      } else if (firebaseError.code === 'auth/invalid-email') {
        setError(t('auth.resetPassword.errors.invalidEmail'));
      } else {
        setError(t('auth.resetPassword.errors.generic'));
      }
    }
    setLoading(false);
  };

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
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-md">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Key className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-4xl font-bold text-center text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('auth.resetPassword.title')}
            </h1>
          </div>
          <h2 className="text-2xl text-gray-600 dark:text-gray-300 text-center">
            {t('auth.resetPassword.subtitle')}
          </h2>
        </div>

        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
          <form onSubmit={handleResetPassword} className="space-y-6">
            {error && (
              <div className="p-3 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm">
                {t('auth.resetPassword.success')}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.resetPassword.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('auth.resetPassword.emailPlaceholder')}
                className="w-full"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('auth.resetPassword.sending') : t('auth.resetPassword.sendResetLink')}
            </Button>

            <p className="text-center text-gray-600 dark:text-gray-400">
              {t('auth.resetPassword.rememberPassword')}{' '}
              <a href="/login" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                {t('auth.resetPassword.signIn')}
              </a>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
