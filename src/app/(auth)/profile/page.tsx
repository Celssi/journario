'use client';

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
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@/i18n/config';
import { auth, db } from '@/lib/firebase';

export default function ProfilePage() {
  const [user, loading] = useAuthState(auth);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState(DEFAULT_LANGUAGE);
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
  const router = useRouter();

  // Check for success message from subscription
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('success') === 'true') {
      setSubscriptionSuccess('Your subscription has been activated successfully!');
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
  }, [user]);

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
          setPreferredLanguage(data.settings?.language || DEFAULT_LANGUAGE);
          setSubscriptionStatus(
            data.isPremium
              ? 'premium'
              : data.subscriptionStatus === 'canceled'
                ? 'canceled'
                : 'free'
          );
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
        settings: {
          language: preferredLanguage,
        },
      });

      setSaveSuccess('Profile updated successfully');
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setSaveError('Failed to update profile. Please try again.');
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
        setPasswordError('New passwords do not match');
        return;
      }

      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      setPasswordSuccess('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error('Error changing password:', err);
      if (err.code === 'auth/wrong-password') {
        setPasswordError('Current password is incorrect');
      } else {
        setPasswordError('Failed to update password. Please try again.');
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
      setPasswordError('Please type DELETE to confirm account deletion');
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
    } catch (err: any) {
      console.error('Error deleting account:', err);
      if (err.code === 'auth/wrong-password') {
        setPasswordError('Current password is incorrect');
      } else {
        setPasswordError('Failed to delete account. Please try again.');
      }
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
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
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
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-2xl">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <User className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              Profile Information
            </h1>
          </div>
          <h2 className="text-2xl text-gray-600 dark:text-gray-300">This is all about you</h2>
        </div>

        <div className="space-y-6">
          {/* Profile Information */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Your display name"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  disabled
                  className="w-full bg-gray-50 dark:bg-gray-800"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Preferred Language</Label>
                <select
                  id="language"
                  value={preferredLanguage}
                  onChange={e => setPreferredLanguage(e.target.value as 'en' | 'fi')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
                >
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="w-full"
                variant="primary"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>

              {saveError && <p className="text-red-500 text-sm">{saveError}</p>}
              {saveSuccess && <p className="text-green-500 text-sm">{saveSuccess}</p>}
            </CardContent>
          </Card>

          {/* Subscription Management */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>Subscription</CardTitle>
            </CardHeader>
            <CardContent>
              {subscriptionSuccess && (
                <div className="mb-4 p-4 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 rounded-lg">
                  {subscriptionSuccess}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="current-plan">Current Plan</Label>
                  <p className="text-lg font-semibold capitalize">{subscriptionStatus}</p>
                </div>
                {subscriptionStatus === 'premium' ? (
                  <div className="space-y-2 w-full">
                    <Button
                      className="w-full"
                      variant="primary"
                      onClick={handleCustomerPortal}
                      disabled={isLoadingPortal}
                    >
                      {isLoadingPortal ? 'Loading...' : 'Manage Subscription'}
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={handleCancelSubscription}
                      disabled={isSubscribing}
                    >
                      {isSubscribing ? 'Processing...' : 'Cancel Subscription'}
                    </Button>
                  </div>
                ) : (
                  <Link href="/pricing" className="w-full block">
                    <Button className="w-full" variant="primary">
                      Upgrade to Premium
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
                <CardTitle>Change Password</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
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
                  {isChangingPassword ? 'Changing Password...' : 'Change Password'}
                </Button>

                {passwordError && <p className="text-red-500 text-sm">{passwordError}</p>}
                {passwordSuccess && <p className="text-green-500 text-sm">{passwordSuccess}</p>}
              </CardContent>
            </Card>
          )}

          {/* Account Deletion */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>Delete Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                Once you delete your account, there is no going back. Please be certain.
              </p>

              <div className="space-y-2">
                <Label htmlFor="confirmDelete">
                  Type <span className="font-mono">DELETE</span> to confirm
                </Label>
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
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
