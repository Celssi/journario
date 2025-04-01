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
import { showError, showSuccess } from '@/lib/toast';
import { User } from '@/models/user';

import ErrorStore from './ErrorStore';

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
            this.setError('Failed to load user data');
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
    if (!auth.currentUser) return false;

    this.isSaving = true;
    this.error = '';
    this.saveSuccess = '';

    try {
      // Update display name in Firebase Auth
      await updateProfile(auth.currentUser, {
        displayName,
      });

      // Update user document in Firestore
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        displayName,
        timezone,
        updatedAt: serverTimestamp(),
      });

      // Show success toast
      showSuccess('Profile updated successfully!');

      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.displayName = displayName;
          this.currentUser.timezone = timezone;
        }
        this.saveSuccess = 'Profile updated successfully';
        this.isSaving = false;
      });
      return true;
    } catch (error) {
      console.error('Error updating profile:', error);

      const errorMessage = 'Failed to update profile';

      runInAction(() => {
        this.setError(errorMessage);
        this.isSaving = false;
      });

      // Show error toast
      showError(errorMessage);

      return false;
    }
  };

  changePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (!auth.currentUser || !auth.currentUser.email) return false;

    if (newPassword !== confirmPassword) {
      this.setPasswordError('New passwords do not match');
      showError('New passwords do not match');
      return false;
    }

    this.isChangingPassword = true;
    this.passwordError = '';
    this.passwordSuccess = '';

    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);

      // Show success toast
      showSuccess('Password changed successfully!');

      runInAction(() => {
        this.passwordSuccess = 'Password changed successfully';
        this.isChangingPassword = false;
      });
      return true;
    } catch (error) {
      console.error('Error changing password:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = 'Failed to change password';
      if (firebaseError.code === 'auth/wrong-password') {
        errorMessage = 'Current password is incorrect';
      }

      runInAction(() => {
        this.setPasswordError(errorMessage);
        this.isChangingPassword = false;
      });

      // Show error toast
      showError(errorMessage);

      return false;
    }
  };

  requestNotificationPermission = async () => {
    if (!this.currentUser) return;

    if (!('Notification' in window)) {
      this.setNotificationError('Notifications are not supported in this browser');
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
          this.setNotificationError('Permission denied for notifications');
          this.isRequestingPermission = false;
        });
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      runInAction(() => {
        this.setNotificationError('Error enabling notifications');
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
    if (!auth.currentUser || !auth.currentUser.email) return false;

    try {
      // Re-authenticate user with current password
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);

      const userId = auth.currentUser.uid;

      // Delete the user's data from Firestore
      await deleteDoc(doc(db, 'users', userId));

      // Delete the user from Firebase Auth
      await deleteUser(auth.currentUser);

      // Show success toast
      showSuccess('Account deleted successfully');

      return true;
    } catch (error) {
      console.error('Error deleting account:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = 'Failed to delete account. Please try again.';
      if (firebaseError.code === 'auth/wrong-password') {
        errorMessage = 'Current password is incorrect';
      }

      // Show error toast
      showError(errorMessage);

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
      // Login with Firebase
      await signInWithEmailAndPassword(auth, email, password);

      // Show success toast
      showSuccess('Login successful!');

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Login error:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = 'Failed to login';
      switch (firebaseError.code) {
        case 'auth/invalid-email':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          errorMessage = 'Invalid email or password';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed login attempts, please try again later';
          break;
        case 'auth/user-disabled':
          errorMessage = 'This account has been disabled';
          break;
      }

      runInAction(() => {
        this.setLoginError(errorMessage);
        this.authLoading = false;
      });

      // Show error toast
      showError(errorMessage);

      return false;
    }
  };

  loginWithGoogle = async () => {
    this.authLoading = true;
    this.loginError = '';

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);

      // Show success toast
      showSuccess('Login successful!');

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Google login error:', error);

      const errorMessage = 'An error occurred during Google login. Please try again.';

      runInAction(() => {
        this.loginError = errorMessage;
        this.authLoading = false;
      });

      // Show error toast
      showError(errorMessage);

      return false;
    }
  };

  register = async (name: string, email: string, password: string) => {
    this.authLoading = true;
    this.registerError = '';

    try {
      // Create user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update profile with name
      await updateProfile(user, {
        displayName: name,
      });

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        displayName: name,
        email: email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        isPremium: false,
        subscriptionStatus: 'free',
      });

      // Show success toast
      showSuccess('Account created successfully!');

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = 'Failed to create account';
      switch (firebaseError.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'This email is already in use';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak';
          break;
      }

      runInAction(() => {
        this.authLoading = false;
        this.setRegisterError(errorMessage);
      });

      // Show error toast
      showError(errorMessage);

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

        // Show success toast for new account
        showSuccess('Account created successfully!');
      } else {
        // Show success toast for login
        showSuccess('Login successful!');
      }

      runInAction(() => {
        this.authLoading = false;
      });

      return true;
    } catch (error) {
      console.error('Google registration error:', error);

      const errorMessage = 'An error occurred during registration. Please try again.';

      runInAction(() => {
        this.registerError = errorMessage;
        this.authLoading = false;
      });

      // Show error toast
      showError(errorMessage);

      return false;
    }
  };

  resetPassword = async (email: string) => {
    this.authLoading = true;
    this.resetPasswordError = '';
    this.resetPasswordSuccess = false;

    try {
      await sendPasswordResetEmail(auth, email);

      // Show success toast
      showSuccess('Password reset email sent. Please check your inbox.');

      runInAction(() => {
        this.resetPasswordSuccess = true;
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Password reset error:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = 'Failed to send reset link';
      switch (firebaseError.code) {
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/user-not-found':
          errorMessage = 'No account found with this email';
          break;
      }

      runInAction(() => {
        this.authLoading = false;
        this.setResetPasswordError(errorMessage);
      });

      // Show error toast
      showError(errorMessage);

      return false;
    }
  };

  setError(error: string, context: string = 'UserStore') {
    this.error = error;
    // Also add to ErrorStore
    if (error) {
      ErrorStore.addError(error, context, 'error');
    }
  }

  // Add similar methods for other error fields
  setLoginError(error: string) {
    this.loginError = error;
    if (error) {
      ErrorStore.addError(error, 'Login', 'error');
    }
  }

  setRegisterError(error: string) {
    this.registerError = error;
    if (error) {
      ErrorStore.addError(error, 'Registration', 'error');
    }
  }

  setResetPasswordError(error: string) {
    this.resetPasswordError = error;
    if (error) {
      ErrorStore.addError(error, 'PasswordReset', 'error');
    }
  }

  setPasswordError(error: string) {
    this.passwordError = error;
    if (error) {
      ErrorStore.addError(error, 'PasswordChange', 'error');
    }
  }

  setNotificationError(error: string) {
    this.notificationError = error;
    if (error) {
      ErrorStore.addError(error, 'Notifications', 'error');
    }
  }
}

const userStore = new UserStore();
export default userStore;
