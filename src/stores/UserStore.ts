import { FirebaseError } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { hasFullAccessEmail } from '@/lib/fullAccessAllowlist';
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
  isSaving = false;
  isChangingPassword = false;

  // Authentication state
  isAuthenticated = false;
  loginError = '';
  registerError = '';
  resetPasswordError = '';
  resetPasswordSuccess = false;
  authLoading = false;
  /** True once the premium flag (Firestore + Patreon sync) has been resolved for this session. */
  premiumResolved = false;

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

          // Sync Patreon-based premium status
          await this.syncPatreonStatus();
          runInAction(() => {
            this.premiumResolved = true;
          });
        } catch (err) {
          console.error('Error in auth state listener:', err);
          runInAction(() => {
            this.setError(i18n.t('auth.profile.errors.loadUserDataFailed'));
            this.loading = false;
            this.premiumResolved = true;
          });
        }
      } else {
        runInAction(() => {
          this.currentUser = null;
          this.isAuthenticated = false;
          this.loading = false;
          this.premiumResolved = false;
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
          pushSubscriptions: data.pushSubscriptions || [],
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
    this.loginError = '';
    this.registerError = '';
    this.resetPasswordError = '';
    this.resetPasswordSuccess = false;
  };

  syncPatreonStatus = async () => {
    try {
      if (this.currentUser && hasFullAccessEmail(this.currentUser.email)) {
        runInAction(() => {
          if (this.currentUser) {
            this.currentUser.isPremium = true;
          }
        });
        return;
      }

      const response = await fetch('/api/auth/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      if (!response.ok) return;

      const data: { isPatron?: boolean } = await response.json();

      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.isPremium = !!data.isPatron;
        }
      });
    } catch (error) {
      // Ignore Patreon status errors and keep existing premium flag
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to sync Patreon status:', error);
      }
    }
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
        updatedAt: new Date(),
      });

      // Show success toast
      showSuccess(i18n.t('auth.profile.errors.saveSuccess'));

      runInAction(() => {
        if (this.currentUser) {
          this.currentUser.displayName = displayName;
          this.currentUser.timezone = timezone;
        }
        this.saveSuccess = i18n.t('auth.profile.errors.saveSuccess');
        this.isSaving = false;
      });
      return true;
    } catch (error) {
      console.error('Error updating profile:', error);

      const errorMessage = i18n.t('auth.profile.errors.saveError');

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
      const msg = i18n.t('auth.profile.changePassword.errors.passwordMismatch');
      this.setPasswordError(msg);
      showError(msg);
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
      showSuccess(i18n.t('auth.profile.changePassword.success'));

      runInAction(() => {
        this.passwordSuccess = i18n.t('auth.profile.changePassword.success');
        this.isChangingPassword = false;
      });
      return true;
    } catch (error) {
      console.error('Error changing password:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = i18n.t('auth.profile.changePassword.errors.generic');
      if (firebaseError.code === 'auth/wrong-password') {
        errorMessage = i18n.t('auth.profile.changePassword.errors.wrongPassword');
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

  deleteAccount = async (currentPassword: string) => {
    if (!auth.currentUser) return false;

    try {
      const isEmailUser = auth.currentUser.providerData.some(p => p.providerId === 'password');
      if (isEmailUser && auth.currentUser.email) {
        const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
        await reauthenticateWithCredential(auth.currentUser, credential);
      }

      const idToken = await auth.currentUser.getIdToken();
      const response = await fetch('/api/user/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });

      const data = await response.json();
      if (!response.ok) {
        const code = (data as { code?: string; error?: string })?.code;
        const msg =
          code === 'internal'
            ? i18n.t('auth.profile.deleteAccount.errors.generic')
            : (data as { error?: string })?.error ||
              i18n.t('auth.profile.deleteAccount.errors.generic');
        throw new Error(msg);
      }

      await signOut(auth);
      showSuccess(i18n.t('auth.profile.deleteAccount.success'));
      return true;
    } catch (error) {
      const firebaseError = error as FirebaseError;
      let errorMessage = i18n.t('auth.profile.deleteAccount.errors.generic');
      if (firebaseError.code === 'auth/wrong-password') {
        errorMessage = i18n.t('auth.profile.deleteAccount.errors.wrongPassword');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      showError(errorMessage);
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
      showSuccess(i18n.t('auth.login.success'));

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Login error:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = i18n.t('auth.login.errors.generic');
      switch (firebaseError.code) {
        case 'auth/invalid-email':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          errorMessage = i18n.t('auth.login.errors.invalidCredentials');
          break;
        case 'auth/too-many-requests':
          errorMessage = i18n.t('auth.login.errors.tooManyAttempts');
          break;
        case 'auth/user-disabled':
          errorMessage = i18n.t('auth.login.errors.userDisabled');
          break;
        default:
          errorMessage = i18n.t('auth.login.errors.generic');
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
      showSuccess(i18n.t('auth.login.success'));

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Google login error:', error);

      const errorMessage = i18n.t('auth.login.errors.googleError');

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
        email,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        isPremium: false,
        subscriptionStatus: 'free',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Show success toast
      showSuccess(i18n.t('auth.register.success'));

      runInAction(() => {
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = i18n.t('auth.register.errors.generic');
      switch (firebaseError.code) {
        case 'auth/email-already-in-use':
          errorMessage = i18n.t('auth.register.errors.emailInUse');
          break;
        case 'auth/invalid-email':
          errorMessage = i18n.t('auth.register.errors.invalidEmail');
          break;
        case 'auth/weak-password':
          errorMessage = i18n.t('auth.register.errors.weakPassword');
          break;
        default:
          errorMessage = i18n.t('auth.register.errors.generic');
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
        // Create user document in Firestore for new users
        await setDoc(doc(db, 'users', user.uid), {
          displayName: user.displayName,
          email: user.email,
          createdAt: new Date(),
          updatedAt: new Date(),
          isPremium: false,
          subscriptionStatus: 'free',
          subscriptionUpdatedAt: Date.now(),
          subscriptionId: null,
          customerId: null,
          subscriptionCurrentPeriodEnd: null,
          subscriptionCancelAtPeriodEnd: false,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });

        // Show success toast for new account
        showSuccess(i18n.t('auth.register.success'));
      } else {
        // Show success toast for login
        showSuccess(i18n.t('auth.login.success'));
      }

      runInAction(() => {
        this.authLoading = false;
      });

      return true;
    } catch (error) {
      console.error('Google registration error:', error);

      const errorMessage = i18n.t('auth.register.errors.generic');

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
      showSuccess(i18n.t('auth.resetPassword.success'));

      runInAction(() => {
        this.resetPasswordSuccess = true;
        this.authLoading = false;
      });
      return true;
    } catch (error) {
      console.error('Password reset error:', error);
      const firebaseError = error as FirebaseError;

      let errorMessage = i18n.t('auth.resetPassword.errors.generic');
      switch (firebaseError.code) {
        case 'auth/invalid-email':
          errorMessage = i18n.t('auth.resetPassword.errors.invalidEmail');
          break;
        case 'auth/user-not-found':
          errorMessage = i18n.t('auth.resetPassword.errors.userNotFound');
          break;
        default:
          errorMessage = i18n.t('auth.resetPassword.errors.generic');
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
}

const userStore = new UserStore();
export default userStore;
