'use client';

import { User } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { UserStore } from '@/stores';

const ProfilePage = observer(() => {
  const [authUser, loading] = useAuthState(auth);
  const [displayName, setDisplayName] = useState('');
  const [timezone, setTimezone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const router = useRouter();
  const { t } = useTranslation();

  // Use MobX store
  const {
    currentUser,
    error,
    saveSuccess,
    passwordError,
    passwordSuccess,
    notificationError,
    subscriptionSuccess,
    isSaving,
    isChangingPassword,
    isRequestingPermission,
    isLoadingPortal,
    isSubscribing,
    isGoogleUser,
    loading: storeLoading,
    updateProfile,
    changePassword,
    requestNotificationPermission: requestPermission,
    disableNotifications,
    deleteAccount,
    customerPortal,
    cancelSubscription,
    resetMessages,
  } = UserStore;

  // Load user data
  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setTimezone(currentUser.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [currentUser]);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !storeLoading && !authUser && !currentUser) {
      router.push('/login');
    }
  }, [loading, storeLoading, authUser, currentUser, router]);

  // Check for success message from subscription
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('success') === 'true') {
      // Subscription success is now handled in the UserStore
    }
  }, []);

  const handleSaveProfile = async () => {
    resetMessages();
    updateProfile(displayName, timezone);
  };

  const handleChangePassword = async () => {
    resetMessages();
    changePassword(currentPassword, newPassword, confirmPassword);

    // Clear password fields if successful
    if (!passwordError && passwordSuccess) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleCustomerPortal = async () => {
    const url = await customerPortal();
    if (url) {
      window.location.href = url;
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmDeleteText !== 'DELETE') {
      return;
    }

    const success = await deleteAccount(currentPassword);
    if (success) {
      router.push('/');
    }
  };

  if (loading || storeLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pineGreen-dark mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            {t('auth.profile.subscription.loading')}
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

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
      <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
        <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
          <div className="flex items-center gap-3">
            <User className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('auth.profile.title')}
            </h1>
          </div>
          <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('auth.profile.subtitle')}
          </h2>
        </div>

        <div className="space-y-6">
          {/* Profile Information */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('auth.profile.displayName')}</Label>
                <Input
                  id="name"
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">{t('auth.profile.timezone')}</Label>
                <Select
                  id="timezone"
                  value={timezone}
                  onChange={e => setTimezone(e.target.value)}
                  options={Intl.supportedValuesOf('timeZone').map(tz => ({
                    value: tz,
                    label: tz.replace(/_/g, ' '),
                  }))}
                  fullWidth
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.profile.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={currentUser.email}
                  disabled
                  className="w-full"
                />
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={isSaving || !displayName || displayName === currentUser.displayName}
                className="w-full"
                variant="primary"
              >
                {isSaving ? t('auth.profile.saving') : t('auth.profile.saveChanges')}
              </Button>

              {error && <p className="text-red-500 text-sm">{error}</p>}
              {saveSuccess && <p className="text-green-500 text-sm">{saveSuccess}</p>}
            </CardContent>
          </Card>

          {/* Change Password */}
          {!isGoogleUser && (
            <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle>{t('auth.profile.changePassword.title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">
                    {t('auth.profile.changePassword.currentPassword')}
                  </Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">
                    {t('auth.profile.changePassword.newPassword')}
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    {t('auth.profile.changePassword.confirmPassword')}
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full"
                  />
                </div>

                <Button
                  onClick={handleChangePassword}
                  disabled={
                    isChangingPassword ||
                    !currentPassword ||
                    !newPassword ||
                    !confirmPassword ||
                    newPassword !== confirmPassword
                  }
                  className="w-full"
                  variant="primary"
                >
                  {isChangingPassword
                    ? t('auth.profile.changePassword.changingPassword')
                    : t('auth.profile.changePassword.changePassword')}
                </Button>

                {passwordError && <p className="text-red-500 text-sm">{passwordError}</p>}
                {passwordSuccess && <p className="text-green-500 text-sm">{passwordSuccess}</p>}
              </CardContent>
            </Card>
          )}

          {/* Notification Settings */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>{t('auth.profile.notifications.title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('auth.profile.notifications.description')}
              </p>

              <div className="space-y-4">
                <Button
                  onClick={() => requestPermission()}
                  disabled={isRequestingPermission}
                  className="w-full"
                  variant="primary"
                >
                  {isRequestingPermission
                    ? t('auth.profile.notifications.requesting')
                    : t('auth.profile.notifications.enableNotifications')}
                </Button>

                {notificationError && <p className="text-red-500 text-sm">{notificationError}</p>}

                {currentUser.fcmTokens && currentUser.fcmTokens.length > 0 && (
                  <div className="mt-4">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100">
                      {t('auth.profile.notifications.registeredDevices')}
                    </h3>
                    <div className="space-y-2">
                      {currentUser.fcmTokens.map((device, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100">
                              {device.deviceType === 'pwa'
                                ? t('auth.profile.notifications.pwaDevice')
                                : t('auth.profile.notifications.browserDevice')}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(device.lastActive).toLocaleString()}
                            </p>
                          </div>
                          <Button
                            onClick={() => disableNotifications(device.token)}
                            disabled={isRequestingPermission}
                            variant="outline"
                          >
                            {t('auth.profile.notifications.disableDevice')}
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button
                      onClick={() => disableNotifications()}
                      className="mt-4 w-full"
                      variant="outline"
                    >
                      {t('auth.profile.notifications.disableAllDevices')}
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Subscription Management */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>{t('auth.profile.subscription.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              {subscriptionSuccess && (
                <div className="mb-4 p-4 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 rounded-lg">
                  {subscriptionSuccess}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="current-plan">{t('auth.profile.subscription.currentPlan')}</Label>
                  <p className="text-lg font-semibold capitalize text-gray-700 dark:text-gray-100">
                    {currentUser.subscriptionStatus}
                  </p>
                </div>
                {currentUser.subscriptionStatus === 'premium' ? (
                  <div className="space-y-2 w-full">
                    <Button
                      className="w-full"
                      variant="primary"
                      onClick={handleCustomerPortal}
                      disabled={isLoadingPortal}
                    >
                      {isLoadingPortal
                        ? t('auth.profile.subscription.loading')
                        : t('auth.profile.subscription.manageSubscription')}
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={cancelSubscription}
                      disabled={isSubscribing}
                    >
                      {isSubscribing
                        ? t('auth.profile.subscription.processing')
                        : t('auth.profile.subscription.cancelSubscription')}
                    </Button>
                  </div>
                ) : (
                  <Link href="/pricing" className="w-full block">
                    <Button className="w-full" variant="primary">
                      {t('auth.profile.subscription.upgradeToPremium')}
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Delete Account */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="text-red-600 dark:text-red-400">
                {t('auth.profile.deleteAccount.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-red-600 dark:text-red-400">
                {t('auth.profile.deleteAccount.warning')}
              </p>

              {!isGoogleUser && (
                <div className="space-y-2">
                  <Label htmlFor="deletePassword">
                    {t('auth.profile.changePassword.currentPassword')}
                  </Label>
                  <Input
                    id="deletePassword"
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="w-full"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="confirmDelete">{t('auth.profile.deleteAccount.confirmText')}</Label>
                <Input
                  id="confirmDelete"
                  type="text"
                  value={confirmDeleteText}
                  onChange={e => setConfirmDeleteText(e.target.value)}
                  className="w-full"
                />
              </div>

              <Button
                onClick={handleDeleteAccount}
                disabled={!currentPassword || confirmDeleteText !== 'DELETE'}
                className="w-full bg-red-500 hover:bg-red-600 text-white dark:bg-red-600 dark:hover:bg-red-700"
                variant="outline"
              >
                {t('auth.profile.deleteAccount.deleteAccount')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
});

export default ProfilePage;
