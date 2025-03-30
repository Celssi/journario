'use client';

import { FirebaseError } from 'firebase/app';
import {
  EmailAuthProvider,
  User as FirebaseUser,
  GoogleAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { deleteDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { User } from 'lucide-react';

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
import { auth, db } from '@/lib/firebase';
import { requestNotificationPermission, updateUserFcmToken } from '@/lib/firebase-messaging';

export default function ProfilePage() {
  const [user, loading] = useAuthState(auth);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [timezone, setTimezone] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<'free' | 'premium' | 'canceled'>(
    'free'
  );
  const [subscriptionSuccess, setSubscriptionSuccess] = useState<string | null>(null);
  const [isLoadingPortal, setIsLoadingPortal] = useState(false);
  const [notificationError, setNotificationError] = useState<string | null>(null);
  const [registeredDevices, setRegisteredDevices] = useState<
    Array<{ token: string; deviceType: string; lastActive: string }>
  >([]);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  // Load registered devices
  useEffect(() => {
    const loadRegisteredDevices = async () => {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const devices = userData.fcmTokens || [];
          setRegisteredDevices(devices);
        }
      }
    };

    loadRegisteredDevices();
  }, [user]);

  // Check for success message from subscription
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('success') === 'true') {
      setSubscriptionSuccess(t('auth.profile.subscription.success'));
      // Update subscription status
      if (user) {
        const userDoc = doc(db, 'users', user.uid);
        updateDoc(userDoc, {
          isPremium: true,
          subscriptionStatus: 'premium',
        }).then(() => {
          setSubscriptionStatus('premium');
        });
      }
    }
  }, [user, t]);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Load user data
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
      // Load additional user data from Firestore
      const loadUserData = async () => {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setSubscriptionStatus(
            data.isPremium
              ? 'premium'
              : data.subscriptionStatus === 'canceled'
                ? 'canceled'
                : 'free'
          );
          setTimezone(data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
        }
      };
      loadUserData();
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      // Update display name
      await updateProfile(user as FirebaseUser, {
        displayName: displayName,
      });

      // Update Firestore document
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        timezone,
      });

      setSaveSuccess(t('auth.profile.errors.saveSuccess'));
    } catch (err) {
      console.error('Error updating profile:', err);
      setSaveError(t('auth.profile.errors.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user) return;
    setIsChangingPassword(true);
    setPasswordError(null);
    setPasswordSuccess(null);

    try {
      if (newPassword !== confirmPassword) {
        setPasswordError(t('auth.profile.changePassword.errors.passwordMismatch'));
        return;
      }

      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      setPasswordSuccess(t('auth.profile.changePassword.success'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error('Error changing password:', err);
      const firebaseError = err as FirebaseError;
      if (firebaseError.code === 'auth/wrong-password') {
        setPasswordError(t('auth.profile.changePassword.errors.wrongPassword'));
      } else {
        setPasswordError(t('auth.profile.changePassword.errors.generic'));
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleCustomerPortal = async () => {
    if (!user) return;

    setIsLoadingPortal(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/stripe/customer-portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      // Redirect to Stripe Customer Portal
      window.location.href = data.url;
    } catch (error) {
      console.error('Error accessing customer portal:', error);
    } finally {
      setIsLoadingPortal(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!user) return;

    setIsSubscribing(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/stripe/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setSubscriptionStatus('canceled');
    } catch (error) {
      console.error('Error canceling subscription:', error);
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    if (confirmDeleteText !== 'DELETE') {
      setPasswordError(t('auth.profile.deleteAccount.errors.wrongPassword'));
      return;
    }

    try {
      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Cancel subscription if exists
      if (subscriptionStatus === 'premium') {
        await handleCancelSubscription();
      }

      // Delete user document from Firestore
      await deleteDoc(doc(db, 'users', user.uid));

      // Delete user account
      await deleteUser(user);

      router.push('/');
    } catch (err) {
      console.error('Error deleting account:', err);
      const firebaseError = err as FirebaseError;
      if (firebaseError.code === 'auth/wrong-password') {
        setPasswordError(t('auth.profile.deleteAccount.errors.wrongPassword'));
      } else {
        setPasswordError(t('auth.profile.deleteAccount.errors.generic'));
      }
    }
  };

  const handleRequestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      setNotificationError(t('auth.profile.notifications.error'));
      return;
    }

    setIsRequestingPermission(true);
    setNotificationError(null);

    try {
      const deviceInfo = await requestNotificationPermission();
      if (deviceInfo && user) {
        await updateUserFcmToken(user.uid, deviceInfo);
        setRegisteredDevices(prev => [...prev, deviceInfo]);
      } else {
        setNotificationError(t('auth.profile.notifications.permissionDenied'));
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      setNotificationError(t('auth.profile.notifications.error'));
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const handleDisableNotifications = async (deviceToken: string | null = null) => {
    if (!user) return;

    setIsRequestingPermission(true);
    setNotificationError(null);

    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        throw new Error('User document not found');
      }

      const userData = userDoc.data();
      const currentTokens = userData.fcmTokens || [];

      const updatedTokens = deviceToken
        ? currentTokens.filter((device: { token: string }) => device.token !== deviceToken)
        : [];

      await updateDoc(doc(db, 'users', user.uid), {
        fcmTokens: updatedTokens,
      });

      setRegisteredDevices(updatedTokens);
    } catch (error) {
      console.error('Error disabling notifications:', error);
      setNotificationError(t('auth.profile.notifications.error'));
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const isGoogleUser = user?.providerData.some(
    provider => provider.providerId === GoogleAuthProvider.PROVIDER_ID
  );

  if (loading) {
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

  if (!user) {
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
                <Input id="email" type="email" value={email} disabled className="w-full" />
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={isSaving || !displayName || displayName === user?.displayName}
                className="w-full"
                variant="primary"
              >
                {isSaving ? t('auth.profile.saving') : t('auth.profile.saveChanges')}
              </Button>

              {saveError && <p className="text-red-500 text-sm">{saveError}</p>}
              {saveSuccess && <p className="text-green-500 text-sm">{saveSuccess}</p>}
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>{t('auth.profile.notifications.title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                {t('auth.profile.notifications.description')}
              </p>

              {/* Enable Notifications Button */}
              {registeredDevices.length === 0 && (
                <Button
                  onClick={handleRequestNotificationPermission}
                  disabled={isRequestingPermission}
                  className="w-full"
                  variant="primary"
                >
                  {isRequestingPermission
                    ? t('auth.profile.notifications.requesting')
                    : t('auth.profile.notifications.enableNotifications')}
                </Button>
              )}

              {/* Registered Devices */}
              {registeredDevices.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">
                    {t('auth.profile.notifications.registeredDevices')}
                  </h3>
                  <div className="space-y-2">
                    {registeredDevices.map((device, index) => (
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
                          onClick={() => handleDisableNotifications(device.token)}
                          disabled={isRequestingPermission}
                          variant="outline"
                        >
                          {t('auth.profile.notifications.disableDevice')}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Disable All Notifications */}
              {registeredDevices.length > 0 && (
                <Button
                  onClick={() => handleDisableNotifications(null)}
                  disabled={isRequestingPermission}
                  className="w-full mt-4"
                  variant="outline"
                >
                  {t('auth.profile.notifications.disableAllDevices')}
                </Button>
              )}

              {notificationError && (
                <p className="text-red-500 text-sm mt-2">{notificationError}</p>
              )}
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
                    {subscriptionStatus}
                  </p>
                </div>
                {subscriptionStatus === 'premium' ? (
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
                      onClick={handleCancelSubscription}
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

          {/* Password Change */}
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
                  disabled={isChangingPassword}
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

          {/* Account Deletion */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>{t('auth.profile.deleteAccount.title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                {t('auth.profile.deleteAccount.warning')}
              </p>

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
                disabled={confirmDeleteText !== 'DELETE'}
                className="w-full"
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
}
