'use client';

import { User } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import {
  ProfileDeleteCard,
  ProfileNotificationsCard,
  ProfilePasswordCard,
  ProfileReminderSettingsCard,
} from '@/app/(auth)/profile/ProfileSections';
import { AppPage } from '@/components/layout/AppPage';
import { CalendarFeedCard } from '@/components/profile/CalendarFeedCard';
import { ExportDataCard } from '@/components/profile/ExportDataCard';
import { PrivacyDataCard } from '@/components/profile/PrivacyDataCard';
import { TimezoneSelect } from '@/components/profile/TimezoneSelect';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { resolveDateOnlyHour, resolveLeadMinutes } from '@/lib/taskReminders';
import { UserStore } from '@/stores';

function subscribeToMobileDevice() {
  return () => {};
}

function getIsMobileDevice() {
  const ua = window.navigator.userAgent || '';
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
}

function getServerIsMobileDevice() {
  return false;
}

const ProfilePage = observer(() => {
  const [authUser, loading] = useAuthState(auth);
  const [displayName, setDisplayName] = useState('');
  const [timezone, setTimezone] = useState('');
  const [reminderLeadMinutes, setReminderLeadMinutes] = useState(30);
  const [dateOnlyReminderHour, setDateOnlyReminderHour] = useState(8);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const isMobileDevice = useSyncExternalStore(
    subscribeToMobileDevice,
    getIsMobileDevice,
    getServerIsMobileDevice
  );
  const router = useRouter();
  const { t } = useTranslation();
  const { state: pushState, subscribe, unsubscribe } = usePushNotifications();

  // Use MobX store
  const {
    currentUser,
    error,
    saveSuccess,
    passwordError,
    passwordSuccess,
    isSaving,
    isChangingPassword,
    isGoogleUser,
    loading: storeLoading,
    updateProfile,
    changePassword,
    deleteAccount,
    resetMessages,
  } = UserStore;

  // Load user data
  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setTimezone(currentUser.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
      setReminderLeadMinutes(resolveLeadMinutes(currentUser.reminderLeadMinutes));
      setDateOnlyReminderHour(resolveDateOnlyHour(currentUser.dateOnlyReminderHour));
    }
  }, [currentUser]);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !storeLoading && !authUser && !currentUser) {
      router.replace('/login');
    }
  }, [loading, storeLoading, authUser, currentUser, router]);

  const handleSaveProfile = async () => {
    resetMessages();
    updateProfile(displayName, timezone, reminderLeadMinutes, dateOnlyReminderHour);
  };

  const remindersChanged =
    currentUser !== null &&
    (resolveLeadMinutes(currentUser.reminderLeadMinutes) !== reminderLeadMinutes ||
      resolveDateOnlyHour(currentUser.dateOnlyReminderHour) !== dateOnlyReminderHour);

  const profileChanged =
    !displayName ||
    remindersChanged ||
    (currentUser !== null &&
      (displayName !== currentUser.displayName ||
        timezone !== (currentUser.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone)));

  const handleChangePassword = async () => {
    resetMessages();
    const success = await changePassword(currentPassword, newPassword, confirmPassword);
    if (success) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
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
          <p className="mt-4 text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <>
      {/* Content */}
      <AppPage narrow>
        <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
          <div className="flex items-center gap-3">
            <User className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 dark:text-blue-400" />
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">
              {t('auth.profile.title')}
            </h1>
          </div>
          <p className="text-base sm:text-lg text-center text-gray-600 dark:text-gray-300">
            {t('auth.profile.subtitle')}
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Information */}
          <Card className="border-gray-200 dark:border-gray-800">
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
                <TimezoneSelect id="timezone" value={timezone} onChange={setTimezone} />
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
                disabled={isSaving || !profileChanged}
                className="w-full"
                variant="primary"
              >
                {isSaving ? t('auth.profile.saving') : t('auth.profile.saveChanges')}
              </Button>

              {error && <p className="text-red-500 text-sm">{error}</p>}
              {saveSuccess && <p className="text-green-500 text-sm">{saveSuccess}</p>}
            </CardContent>
          </Card>

          <ProfileReminderSettingsCard
            leadMinutes={reminderLeadMinutes}
            dateOnlyHour={dateOnlyReminderHour}
            onLeadMinutesChange={setReminderLeadMinutes}
            onDateOnlyHourChange={setDateOnlyReminderHour}
            t={t}
          />

          {pushState.isSupported && isMobileDevice && (
            <ProfileNotificationsCard
              pushState={pushState}
              subscribe={subscribe}
              unsubscribe={unsubscribe}
              t={t}
            />
          )}

          {!isGoogleUser && (
            <ProfilePasswordCard
              currentPassword={currentPassword}
              newPassword={newPassword}
              confirmPassword={confirmPassword}
              isChangingPassword={isChangingPassword}
              passwordError={passwordError}
              passwordSuccess={passwordSuccess}
              onCurrentPasswordChange={setCurrentPassword}
              onNewPasswordChange={setNewPassword}
              onConfirmPasswordChange={setConfirmPassword}
              onSubmit={handleChangePassword}
              t={t}
            />
          )}

          <CalendarFeedCard />

          <ExportDataCard />

          <PrivacyDataCard />

          <ProfileDeleteCard
            isGoogleUser={isGoogleUser}
            currentPassword={currentPassword}
            confirmDeleteText={confirmDeleteText}
            onCurrentPasswordChange={setCurrentPassword}
            onConfirmDeleteTextChange={setConfirmDeleteText}
            onDelete={handleDeleteAccount}
            t={t}
          />
        </div>
      </AppPage>
    </>
  );
});

export default ProfilePage;
