'use client';

import { FirebaseError } from 'firebase/app';
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { UserPlus } from 'lucide-react';

import { FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { requestNotificationPermission } from '@/lib/firebase-messaging';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  // Password validation functions
  const hasMinLength = (pwd: string) => pwd.length >= 8;
  const hasUpperCase = (pwd: string) => /[A-Z]/.test(pwd);
  const hasLowerCase = (pwd: string) => /[a-z]/.test(pwd);
  const hasSpecialChar = (pwd: string) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
  const hasNumber = (pwd: string) => /[0-9]/.test(pwd);

  const passwordRequirements = [
    { check: hasMinLength, label: t('auth.register.requirements.minLength') },
    { check: hasUpperCase, label: t('auth.register.requirements.uppercase') },
    { check: hasLowerCase, label: t('auth.register.requirements.lowercase') },
    { check: hasSpecialChar, label: t('auth.register.requirements.special') },
    { check: hasNumber, label: t('auth.register.requirements.number') },
  ];

  const handleEmailRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password !== confirmPassword) {
      setError(t('auth.register.errors.passwordMismatch'));
      setLoading(false);
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const user = result.user;

      // Request notification permission and get FCM token
      const fcmToken = await requestNotificationPermission();

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        displayName: name,
        email: user.email,
        createdAt: new Date(),
        isPremium: false,
        subscriptionStatus: 'free',
        subscriptionUpdatedAt: Date.now(),
        subscriptionId: null,
        customerId: null,
        subscriptionCurrentPeriodEnd: null,
        subscriptionCancelAtPeriodEnd: false,
        fcmToken,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      router.push('/app');
    } catch (err) {
      console.error('Registration error:', err);
      const firebaseError = err as FirebaseError;
      if (firebaseError.code === 'auth/email-already-in-use') {
        setError(t('auth.register.errors.emailInUse'));
      } else if (firebaseError.code === 'auth/invalid-email') {
        setError(t('auth.register.errors.invalidEmail'));
      } else {
        setError(t('auth.register.errors.generic'));
      }
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError(null);
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Request notification permission and get FCM token
      const fcmToken = await requestNotificationPermission();

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        displayName: user.displayName,
        email: user.email,
        createdAt: new Date(),
        isPremium: false,
        subscriptionStatus: 'free',
        subscriptionUpdatedAt: Date.now(),
        subscriptionId: null,
        customerId: null,
        subscriptionCurrentPeriodEnd: null,
        subscriptionCancelAtPeriodEnd: false,
        fcmToken,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      router.push('/app');
    } catch (err) {
      console.error('Google registration error:', err);
      setError(t('auth.register.errors.generic'));
      setLoading(false);
    }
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
            <UserPlus className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl text-center font-bold text-gray-800 dark:text-white bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('auth.register.title')}
            </h1>
          </div>
          <h2 className="text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('auth.register.subtitle')}
          </h2>
        </div>

        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
          <form onSubmit={handleEmailRegister} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">{t('auth.register.fullName')}</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t('auth.register.namePlaceholder')}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.register.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('auth.register.emailPlaceholder')}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.register.password')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t('auth.register.passwordPlaceholder')}
                className="w-full"
              />
              <div className="mt-2 space-y-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t('auth.register.passwordRequirements')}
                </p>
                <ul className="text-sm space-y-1">
                  {passwordRequirements.map((req, index) => (
                    <li
                      key={index}
                      className={`flex items-center gap-2 ${
                        req.check(password)
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      <span className="w-4 h-4 flex items-center justify-center">
                        {req.check(password) ? '✓' : '•'}
                      </span>
                      {req.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('auth.register.confirmPassword')}</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder={t('auth.register.confirmPasswordPlaceholder')}
                className="w-full"
              />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {t('auth.register.errors.passwordMismatch')}
                </p>
              )}
            </div>

            {error && (
              <div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-md">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('auth.register.creatingAccount') : t('auth.register.createAccount')}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-indigo-200 dark:border-indigo-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white/80 dark:bg-gray-900/80 text-indigo-400 dark:text-indigo-300">
                  {t('auth.register.orContinueWith')}
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full bg-white/80 dark:bg-gray-900/80 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/80 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400"
              onClick={handleGoogleRegister}
              disabled={loading}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {loading ? t('auth.register.creatingAccount') : t('auth.register.signUpWithGoogle')}
            </Button>

            <p className="text-center text-gray-600 dark:text-gray-400">
              {t('auth.register.haveAccount')}{' '}
              <a href="/login" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                {t('auth.register.signIn')}
              </a>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
