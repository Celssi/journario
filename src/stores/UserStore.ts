import { FirebaseError } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import { auth, db } from '@/lib/firebase';
import { requestNotificationPermission, updateUserFcmToken } from '@/lib/firebase-messaging';
import { User } from '@/models/user';

class UserStore {
  currentUser: User | null = null;
  loading = false;
  error = '';
  saveSuccess = '';
  passwordError = '';
  passwordSuccess = '';
  notificationError = '';
  subscriptionSuccess = '';
  isSaving = false;
  isChangingPassword = false;
  isRequestingPermission = false;
  isLoadingPortal = false;
  isSubscribing = false;

  // Authentication state
  isAuthenticated = false;
  loginError = '';
  registerError = '';
  resetPasswordError = '';
  resetPasswordSuccess = false;
  authLoading = false;

  constructor() {
    makeAutoObservable(this);
    this.initializeAuthListener();
  }

  private initializeAuthListener() {
    auth.onAuthStateChanged(async firebaseUser => {
      if (firebaseUser) {
        this.loading = true;
        this.isAuthenticated = true;
        try {
          const userData = await this.fetchUserData(firebaseUser.uid);
          runInAction(() => {
            this.currentUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || '',
              photoURL: firebaseUser.photoURL || undefined,
              ...userData,
            };
            this.loading = false;
          });
        } catch (err) {
          console.error('Error in auth state listener:', err);
          runInAction(() => {
            this.error = 'Failed to load user data';
            this.loading = false;
          });
        }
      } else {
        runInAction(() => {
          this.currentUser = null;
          this.isAuthenticated = false;
          this.loading = false;
        });
      }
    });
  }

  async fetchUserData(uid: string): Promise<Partial<User>> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          displayName: data.displayName,
          timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          isPremium: data.isPremium || false,
          subscriptionStatus: data.subscriptionStatus || 'free',
          fcmTokens: data.fcmTokens || [],
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
        };
      }
      return {};
    } catch (err) {
      console.error('Error fetching user data:', err);
      return {};
    }
  }

  resetMessages = () => {
    this.error = '';
    this.saveSuccess = '';
    this.passwordError = '';
    this.passwordSuccess = '';
    this.notificationError = '';
    this.subscriptionSuccess = '';
    this.loginError = '';
    this.registerError = '';
    this.resetPasswordError = '';
    this.resetPasswordSuccess = false;
  };

  get isGoogleUser() {
    if (!this.currentUser) return false;
    const user = auth.currentUser;
    return user?.providerData.some(
      provider => provider.providerId === GoogleAuthProvider.PROVIDER_ID
    );
  }

  updateProfile = async (displayName: string, timezone: string) => {
    if (!this.currentUser || !auth.currentUser) return;

    this.isSaving = true;
    this.error = '';
    this.saveSuccess = '';

    try {
      // Update display name in Firebase Auth
      await updateProfile(auth.currentUser, {
        displayName: displayName,
      });

      // Update Firestore document
      await updateDoc(doc(db, 'users', this.currentUser.uid), {
        displayName,
        timezone,
        updatedAt: serverTimestamp(),
      });

      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.displayName = displayName;
          this.currentUser.timezone = timezone;
        }
        this.saveSuccess = 'Profile updated successfully';
        this.isSaving = false;
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      runInAction(() => {
        this.error = 'Failed to update profile. Please try again.';
        this.isSaving = false;
      });
    }
  };

  changePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (!this.currentUser || !auth.currentUser || !auth.currentUser.email) return;

    this.isChangingPassword = true;
    this.passwordError = '';
    this.passwordSuccess = '';

    try {
      if (newPassword !== confirmPassword) {
        runInAction(() => {
          this.passwordError = 'Passwords do not match';
          this.isChangingPassword = false;
        });
        return;
      }

      // Reauthenticate user
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Update password
      await updatePassword(auth.currentUser, newPassword);

      runInAction(() => {
        this.passwordSuccess = 'Password updated successfully';
        this.isChangingPassword = false;
      });
    } catch (error) {
      console.error('Error changing password:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        if (firebaseError.code === 'auth/wrong-password') {
          this.passwordError = 'Current password is incorrect';
        } else {
          this.passwordError = 'Failed to update password. Please try again.';
        }
        this.isChangingPassword = false;
      });
    }
  };

  requestNotificationPermission = async () => {
    if (!this.currentUser) return;

    if (!('Notification' in window)) {
      this.notificationError = 'Notifications are not supported in this browser';
      return;
    }

    this.isRequestingPermission = true;
    this.notificationError = '';

    try {
      const deviceInfo = await requestNotificationPermission();
      if (deviceInfo) {
        await updateUserFcmToken(this.currentUser.uid, deviceInfo);

        runInAction(() => {
          if (this.currentUser && this.currentUser.fcmTokens) {
            this.currentUser.fcmTokens = [...this.currentUser.fcmTokens, deviceInfo];
          } else if (this.currentUser) {
            this.currentUser.fcmTokens = [deviceInfo];
          }
          this.isRequestingPermission = false;
        });
      } else {
        runInAction(() => {
          this.notificationError = 'Permission denied for notifications';
          this.isRequestingPermission = false;
        });
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      runInAction(() => {
        this.notificationError = 'Error enabling notifications';
        this.isRequestingPermission = false;
      });
    }
  };

  disableNotifications = async (deviceToken: string | null = null) => {
    if (!this.currentUser) return;

    this.isRequestingPermission = true;
    this.notificationError = '';

    try {
      const userDoc = await getDoc(doc(db, 'users', this.currentUser.uid));
      if (!userDoc.exists()) {
        throw new Error('User document not found');
      }

      const userData = userDoc.data();
      const currentTokens = userData.fcmTokens || [];

      const updatedTokens = deviceToken
        ? currentTokens.filter((device: { token: string }) => device.token !== deviceToken)
        : [];

      await updateDoc(doc(db, 'users', this.currentUser.uid), {
        fcmTokens: updatedTokens,
      });

      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.fcmTokens = updatedTokens;
        }
        this.isRequestingPermission = false;
      });
    } catch (error) {
      console.error('Error disabling notifications:', error);
      runInAction(() => {
        this.notificationError = 'Error disabling notifications';
        this.isRequestingPermission = false;
      });
    }
  };

  deleteAccount = async (currentPassword: string) => {
    if (!this.currentUser || !auth.currentUser || !auth.currentUser.email) return false;

    try {
      // Reauthenticate user
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Delete user document from Firestore
      await deleteDoc(doc(db, 'users', this.currentUser.uid));

      // Delete user account
      await deleteUser(auth.currentUser);

      runInAction(() => {
        this.currentUser = null;
      });

      return true;
    } catch (error) {
      console.error('Error deleting account:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        if (firebaseError.code === 'auth/wrong-password') {
          this.passwordError = 'Current password is incorrect';
        } else {
          this.passwordError = 'Failed to delete account. Please try again.';
        }
      });

      return false;
    }
  };

  customerPortal = async () => {
    if (!this.currentUser || !auth.currentUser) return null;

    this.isLoadingPortal = true;
    try {
      const idToken = await auth.currentUser.getIdToken();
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

      this.isLoadingPortal = false;
      return data.url;
    } catch (error) {
      console.error('Error accessing customer portal:', error);
      this.isLoadingPortal = false;
      return null;
    }
  };

  cancelSubscription = async () => {
    if (!this.currentUser || !auth.currentUser) return false;

    this.isSubscribing = true;
    try {
      const idToken = await auth.currentUser.getIdToken();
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

      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.subscriptionStatus = 'canceled';
        }
        this.isSubscribing = false;
      });

      return true;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      this.isSubscribing = false;
      return false;
    }
  };

  // Authentication methods
  login = async (email: string, password: string) => {
    this.authLoading = true;
    this.loginError = '';

    try {
      await signInWithEmailAndPassword(auth, email, password);
      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Login error:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        if (
          firebaseError.code === 'auth/user-not-found' ||
          firebaseError.code === 'auth/wrong-password'
        ) {
          this.loginError = 'Invalid email or password';
        } else if (firebaseError.code === 'auth/too-many-requests') {
          this.loginError = 'Too many failed login attempts. Please try again later.';
        } else {
          this.loginError = 'An error occurred during login. Please try again.';
        }
        this.authLoading = false;
      });

      return false;
    }
  };

  loginWithGoogle = async () => {
    this.authLoading = true;
    this.loginError = '';

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Google login error:', error);

      runInAction(() => {
        this.loginError = 'An error occurred during Google login. Please try again.';
        this.authLoading = false;
      });

      return false;
    }
  };

  register = async (name: string, email: string, password: string) => {
    this.authLoading = true;
    this.registerError = '';

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const user = result.user;

      // Request notification permission and get FCM token
      const deviceInfo = await requestNotificationPermission();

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
        fcmTokens: deviceInfo ? [deviceInfo] : [],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      // Update display name in Firebase Auth
      await updateProfile(user, {
        displayName: name,
      });

      runInAction(() => {
        this.authLoading = false;
      });

      return true;
    } catch (error) {
      console.error('Registration error:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        if (firebaseError.code === 'auth/email-already-in-use') {
          this.registerError = 'This email is already registered. Please sign in instead.';
        } else if (firebaseError.code === 'auth/invalid-email') {
          this.registerError = 'Invalid email address';
        } else {
          this.registerError = 'An error occurred during registration. Please try again.';
        }
        this.authLoading = false;
      });

      return false;
    }
  };

  registerWithGoogle = async () => {
    this.authLoading = true;
    this.registerError = '';

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user document already exists
      const userDoc = await getDoc(doc(db, 'users', user.uid));

      if (!userDoc.exists()) {
        // Request notification permission and get FCM token
        const deviceInfo = await requestNotificationPermission();

        // Create user document in Firestore for new users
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
          fcmTokens: deviceInfo ? [deviceInfo] : [],
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      }

      runInAction(() => {
        this.authLoading = false;
      });

      return true;
    } catch (error) {
      console.error('Google registration error:', error);

      runInAction(() => {
        this.registerError = 'An error occurred during registration. Please try again.';
        this.authLoading = false;
      });

      return false;
    }
  };

  resetPassword = async (email: string) => {
    this.authLoading = true;
    this.resetPasswordError = '';
    this.resetPasswordSuccess = false;

    try {
      await sendPasswordResetEmail(auth, email);

      runInAction(() => {
        this.authLoading = false;
        this.resetPasswordSuccess = true;
      });

      return true;
    } catch (error) {
      console.error('Password reset error:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        if (firebaseError.code === 'auth/user-not-found') {
          this.resetPasswordError = 'No user found with this email address';
        } else if (firebaseError.code === 'auth/invalid-email') {
          this.resetPasswordError = 'Invalid email address';
        } else {
          this.resetPasswordError = 'An error occurred. Please try again.';
        }
        this.authLoading = false;
      });

      return false;
    }
  };
}

const userStore = new UserStore();
export default userStore;
