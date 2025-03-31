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
        this.setError('Failed to update profile. Please try again.');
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
          this.setPasswordError('Passwords do not match');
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
          this.setPasswordError('Current password is incorrect');
        } else {
          this.setPasswordError('Failed to update password. Please try again.');
        }
        this.isChangingPassword = false;
      });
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
        this.authLoading = false;
        
        switch (firebaseError.code) {
          case 'auth/invalid-email':
            this.setLoginError('Invalid email address');
            break;
          case 'auth/user-disabled':
            this.setLoginError('This account has been disabled');
            break;
          case 'auth/user-not-found':
          case 'auth/wrong-password':
            this.setLoginError('Invalid email or password');
            break;
          default:
            this.setLoginError('An error occurred during login. Please try again.');
        }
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

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        this.authLoading = false;
        
        switch (firebaseError.code) {
          case 'auth/email-already-in-use':
            this.setRegisterError('This email is already in use');
            break;
          case 'auth/invalid-email':
            this.setRegisterError('Invalid email address');
            break;
          case 'auth/weak-password':
            this.setRegisterError('Password is too weak');
            break;
          default:
            this.setRegisterError('Failed to create account');
        }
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
        this.resetPasswordSuccess = true;
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Password reset error:', error);
      const firebaseError = error as FirebaseError;

      runInAction(() => {
        this.authLoading = false;
        
        switch (firebaseError.code) {
          case 'auth/invalid-email':
            this.setResetPasswordError('Invalid email address');
            break;
          case 'auth/user-not-found':
            this.setResetPasswordError('No account found with this email');
            break;
          default:
            this.setResetPasswordError('Failed to send reset link');
        }
      });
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
