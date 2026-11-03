'use client';

import { observer } from 'mobx-react-lite';

import { FormEvent, useEffect, useState } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useTranslation } from '@/hooks/useTranslation';
import { UserStore } from '@/stores';

const hasMinLength = (pwd: string) => pwd.length >= 8;
const hasUpperCase = (pwd: string) => /[A-Z]/.test(pwd);
const hasLowerCase = (pwd: string) => /[a-z]/.test(pwd);
const hasSpecialChar = (pwd: string) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
const hasNumber = (pwd: string) => /[0-9]/.test(pwd);

const RegisterPage = observer(() => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const router = useRouter();
  const { t } = useTranslation();

  // Use MobX store
  const { registerError, authLoading, isAuthenticated, register, registerWithGoogle } = UserStore;

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/app');
    }
  }, [isAuthenticated, router]);

  const passwordRequirements = [
    { check: hasMinLength, label: t('auth.register.requirements.minLength') },
    { check: hasUpperCase, label: t('auth.register.requirements.uppercase') },
    { check: hasLowerCase, label: t('auth.register.requirements.lowercase') },
    { check: hasSpecialChar, label: t('auth.register.requirements.special') },
    { check: hasNumber, label: t('auth.register.requirements.number') },
  ];

  const handleEmailRegister = async (e: FormEvent) => {
    e.preventDefault();
    UserStore.resetMessages();

    if (password !== confirmPassword) {
      // Set local validation error - not using the store for this immediate UI feedback
      return;
    }

    const success = await register(name, email, password);
    if (success) {
      router.replace('/app');
    }
  };

  const handleGoogleRegister = async () => {
    UserStore.resetMessages();
    const success = await registerWithGoogle();
    if (success) {
      router.replace('/app');
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-md">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <BrandMark size={72} priority className="rounded-[24%] shadow-lg shadow-amber-900/10" />
          <div className="flex items-center gap-3">
            <h1 className="text-4xl text-center font-bold text-gray-900 dark:text-gray-100">
              {t('auth.register.title')}
            </h1>
          </div>
          <h2 className="text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('auth.register.subtitle')}
          </h2>
        </div>

        <Card>
          <form onSubmit={handleEmailRegister} className="space-y-6">
            {registerError && <FormErrorAlert>{registerError}</FormErrorAlert>}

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
                  {passwordRequirements.map((req, _index) => (
                    <li
                      key={req.label}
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

            <Button
              type="submit"
              className="w-full"
              disabled={
                authLoading ||
                !name ||
                !email ||
                !password ||
                password !== confirmPassword ||
                !passwordRequirements.every(req => req.check(password))
              }
            >
              {authLoading ? t('auth.register.creatingAccount') : t('auth.register.createAccount')}
            </Button>

            <GoogleAuthButton
              dividerLabel={t('auth.register.orContinueWith')}
              label={
                authLoading
                  ? t('auth.register.creatingAccount')
                  : t('auth.register.signUpWithGoogle')
              }
              disabled={authLoading}
              onClick={handleGoogleRegister}
            />

            <p className="text-center text-gray-600 dark:text-gray-400">
              {t('auth.register.haveAccount')}{' '}
              <Link href="/login" className="text-blue-600 dark:text-blue-400 hover:underline">
                {t('auth.register.signIn')}
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
});

export default RegisterPage;
