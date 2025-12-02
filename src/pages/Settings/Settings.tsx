import React, { useState } from 'react';
import { useSettings, useAppStore } from '../../store/useAppStore';
import notificationService from '../../services/notifications';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useTheme } from '../../components/theme-provider';
import { useI18n } from '../../i18n';

const Settings: React.FC = () => {
  const settings = useSettings();
  const { updateSettings, isLoading } = useAppStore();
  const { setTheme } = useTheme();
  const { setLang } = useI18n();
  const [hasChanges, setHasChanges] = useState(false);

  const [formData, setFormData] = useState({
    notificationLeadDays: settings.notificationLeadDays,
    defaultQuantity: settings.defaultQuantity,
    language: settings.language,
    notificationsEnabled: settings.notificationsEnabled,
    theme: settings.theme
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' 
      ? (e.target as HTMLInputElement).checked
      : type === 'number' 
        ? parseInt(value) || 0 
        : value;

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
    setHasChanges(true);
  };

  const handleThemeImmediate = (e: React.ChangeEvent<HTMLSelectElement>) => {
    handleInputChange(e);
    setTheme(e.target.value as 'light' | 'dark' | 'system');
  };

  const handleSave = async () => {
    try {
      await updateSettings(formData);
      setLang(formData.language); // Apply language change on save
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleRequestNotificationPermission = async () => {
    try {
      const permission = await notificationService.requestPermission();
      if (permission === 'granted') {
        setFormData(prev => ({ ...prev, notificationsEnabled: true }));
        setHasChanges(true);
      }
    } catch (error) {
      console.error('Failed to request notification permission:', error);
    }
  };

  const handleReset = () => {
    setFormData({
      notificationLeadDays: settings.notificationLeadDays,
      defaultQuantity: settings.defaultQuantity,
      language: settings.language,
      notificationsEnabled: settings.notificationsEnabled,
      theme: settings.theme
    });
    setHasChanges(false);
  };

  const { t } = useI18n();

  if (isLoading) {
    return <LoadingSpinner message="Saving settings..." />;
  }

  return (
    <div className="grid gap-6">
      <div className="border rounded p-4">
        <h3 className="font-medium mb-3">{t('notifications')}</h3>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            name="notificationsEnabled"
            checked={formData.notificationsEnabled}
            onChange={handleInputChange}
          />
          <label className="text-sm">{t('enableNotifications')}</label>
        </div>
        {!notificationService.isEnabled() && (
          <div className="grid gap-1">
            <button 
              className="px-3 py-2 rounded border w-fit"
              onClick={handleRequestNotificationPermission}
            >
              Enable Notifications
            </button>
            <p className="text-xs opacity-80">
              Allow system notifications to receive alerts even when the app is unfocused.
            </p>
          </div>
        )}
        <div className="grid gap-1 mt-3">
          <label htmlFor="notificationLeadDays" className="text-sm">{t('warningDays')}</label>
          <input
            type="number"
            id="notificationLeadDays"
            name="notificationLeadDays"
            value={formData.notificationLeadDays}
            onChange={handleInputChange}
            className="px-3 py-2 rounded border w-32"
            min="1"
            max="30"
          />
          <p className="text-xs opacity-80">{t('warningHelp')}</p>
        </div>
      </div>

      <div className="border rounded p-4">
        <h3 className="font-medium mb-3">{t('defaults')}</h3>
        <div className="grid gap-1">
          <label htmlFor="defaultQuantity" className="text-sm">{t('defaultQuantity')}</label>
          <input
            type="number"
            id="defaultQuantity"
            name="defaultQuantity"
            value={formData.defaultQuantity}
            onChange={handleInputChange}
            className="px-3 py-2 rounded border w-32"
            min="1"
          />
          <p className="text-xs opacity-80">{t('defaultQuantityHelp')}</p>
        </div>
      </div>

      <div className="border rounded p-4">
        <h3 className="font-medium mb-3">{t('appearance')}</h3>
        <div className="grid gap-1">
          <label htmlFor="theme" className="text-sm">{t('theme')}</label>
          <select
            id="theme"
            name="theme"
            value={formData.theme}
            onChange={handleThemeImmediate}
            className="px-3 py-2 rounded border w-40"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
          <p className="text-xs opacity-80">{t('chooseScheme')}</p>
        </div>
      </div>

      <div className="border rounded p-4">
        <h3 className="font-medium mb-3">{t('language')}</h3>
        <div className="grid gap-1">
          <label htmlFor="language" className="text-sm">{t('language')}</label>
          <select
            id="language"
            name="language"
            value={formData.language}
            onChange={handleInputChange}
            className="px-3 py-2 rounded border w-40"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="it">Italiano</option>
          </select>
          <p className="text-xs opacity-80">{t('chooseLanguage')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button 
          className="px-3 py-2 rounded bg-primary text-primary-foreground"
          onClick={handleSave}
          disabled={!hasChanges}
        >
          {t('saveChanges')}
        </button>
        <button 
          className="px-3 py-2 rounded border"
          onClick={handleReset}
          disabled={!hasChanges}
        >
          {t('reset')}
        </button>
      </div>
    </div>
  );
};

export default Settings;


