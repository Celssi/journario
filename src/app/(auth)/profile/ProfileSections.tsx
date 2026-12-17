import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import type { PushNotificationState } from '@/hooks/usePushNotifications';
import { LEAD_MINUTE_OPTIONS } from '@/lib/taskReminders';

type Translate = (key: string) => string;

export function ProfileReminderSettingsCard({
  leadMinutes,
  dateOnlyHour,
  onLeadMinutesChange,
  onDateOnlyHourChange,
  t,
}: {
  leadMinutes: number;
  dateOnlyHour: number;
  onLeadMinutesChange: (value: number) => void;
  onDateOnlyHourChange: (value: number) => void;
  t: Translate;
}) {
  const hours = Array.from({ length: 24 }, (_, hour) => hour);
  const leadOptions = LEAD_MINUTE_OPTIONS.map(minutes => ({
    value: String(minutes),
    label: t(`auth.profile.reminders.leadOption${minutes}`),
  }));
  return (
    <Card className="border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle>{t('auth.profile.reminders.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reminderLeadMinutes">{t('auth.profile.reminders.leadLabel')}</Label>
          <Select
            id="reminderLeadMinutes"
            value={String(leadMinutes)}
            onChange={e => onLeadMinutesChange(Number(e.target.value))}
            options={leadOptions}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateOnlyReminderHour">{t('auth.profile.reminders.dateOnlyLabel')}</Label>
          <Select
            id="dateOnlyReminderHour"
            value={String(dateOnlyHour)}
            onChange={e => onDateOnlyHourChange(Number(e.target.value))}
            options={hours.map(hour => ({
              value: String(hour),
              label: `${String(hour).padStart(2, '0')}:00`,
            }))}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function ProfileNotificationsCard({
  pushState,
  subscribe,
  unsubscribe,
  t,
}: {
  pushState: PushNotificationState;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  t: Translate;
}) {
  return (
    <Card className="border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle>{t('auth.profile.notifications.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          {t('auth.profile.notifications.description')}
        </p>
        {pushState.permission === 'denied' && (
          <p className="text-amber-600 dark:text-amber-400 text-sm mb-4">
            {t('auth.profile.notifications.permissionDenied')}
          </p>
        )}
        {pushState.error && <p className="text-red-500 text-sm mb-4">{pushState.error}</p>}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {pushState.isRegistered
              ? t('auth.profile.notifications.notificationsEnabled')
              : t('auth.profile.notifications.currentDevice')}
          </p>
          {pushState.isRegistered ? (
            <Button variant="outline" onClick={unsubscribe} disabled={pushState.isLoading}>
              {pushState.isLoading
                ? t('auth.profile.notifications.requesting')
                : t('auth.profile.notifications.disableOnThisDevice')}
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={subscribe}
              disabled={pushState.isLoading || pushState.permission === 'denied'}
            >
              {pushState.isLoading
                ? t('auth.profile.notifications.requesting')
                : t('auth.profile.notifications.enableNotifications')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProfilePasswordCard({
  currentPassword,
  newPassword,
  confirmPassword,
  isChangingPassword,
  passwordError,
  passwordSuccess,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
  t,
}: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  isChangingPassword: boolean | undefined;
  passwordError: string;
  passwordSuccess: string;
  onCurrentPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onSubmit: () => void;
  t: Translate;
}) {
  return (
    <Card className="border-gray-200 dark:border-gray-800">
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
            onChange={e => onCurrentPasswordChange(e.target.value)}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="newPassword">{t('auth.profile.changePassword.newPassword')}</Label>
          <Input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={e => onNewPasswordChange(e.target.value)}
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
            onChange={e => onConfirmPasswordChange(e.target.value)}
            className="w-full"
          />
        </div>

        <Button
          onClick={onSubmit}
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
  );
}

export function ProfileDeleteCard({
  isGoogleUser,
  currentPassword,
  confirmDeleteText,
  onCurrentPasswordChange,
  onConfirmDeleteTextChange,
  onDelete,
  t,
}: {
  isGoogleUser: boolean | undefined;
  currentPassword: string;
  confirmDeleteText: string;
  onCurrentPasswordChange: (value: string) => void;
  onConfirmDeleteTextChange: (value: string) => void;
  onDelete: () => void;
  t: Translate;
}) {
  return (
    <Card className="border-gray-200 dark:border-gray-800">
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
              onChange={e => onCurrentPasswordChange(e.target.value)}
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
            onChange={e => onConfirmDeleteTextChange(e.target.value)}
            className="w-full"
          />
        </div>

        <Button
          onClick={onDelete}
          disabled={(!isGoogleUser && !currentPassword) || confirmDeleteText !== 'DELETE'}
          className="w-full font-semibold tracking-wide"
          variant="danger"
        >
          {t('auth.profile.deleteAccount.deleteAccount')}
        </Button>
      </CardContent>
    </Card>
  );
}
