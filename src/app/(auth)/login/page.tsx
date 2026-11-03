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

const LoginPage = observer(() => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { t } = useTranslation();

  // Use MobX store
  const { loginError, authLoading, isAuthenticated, login, loginWithGoogle } = UserStore;

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/app');
    }
  }, [isAuthenticated, router]);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    UserStore.resetMessages();
    const success = await login(email, password);
    if (success) {
      router.replace('/app');
    }
  };

  const handleGoogleLogin = async () => {
    UserStore.resetMessages();
    const success = await loginWithGoogle();
    if (success) {
      router.replace('/app');
    }
  };

  return (
    <>
      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-md">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <BrandMark size={72} priority className="rounded-[24%] shadow-lg shadow-amber-900/10" />
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold text-center text-gray-900 dark:text-gray-100">
              {t('auth.login.title')}
            </h1>
          </div>
          <h2 className="text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('auth.login.subtitle')}
          </h2>
        </div>

        <Card>
          <form onSubmit={handleEmailLogin} className="space-y-6">
            {loginError && <FormErrorAlert>{loginError}</FormErrorAlert>}

            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.login.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('auth.login.emailPlaceholder')}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.login.password')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t('auth.login.passwordPlaceholder')}
                className="w-full"
              />
            </div>

            <div className="flex items-center justify-end">
              <Link
                href="/forgot-password"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                {t('auth.login.forgotPassword')}
              </Link>
            </div>

            <Button type="submit" className="w-full" disabled={authLoading}>
              {authLoading ? t('auth.login.signingIn') : t('auth.login.signIn')}
            </Button>

            <GoogleAuthButton
              dividerLabel={t('auth.login.orContinueWith')}
              label={authLoading ? t('auth.login.signingIn') : t('auth.login.signInWithGoogle')}
              disabled={authLoading}
              onClick={handleGoogleLogin}
            />

            <p className="text-center text-gray-600 dark:text-gray-400">
              {t('auth.login.noAccount')}{' '}
              <Link href="/register" className="text-blue-600 dark:text-blue-400 hover:underline">
                {t('auth.login.signUp')}
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </>
  );
});

export default LoginPage;
