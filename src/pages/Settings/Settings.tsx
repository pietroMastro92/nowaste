import React, { useState } from 'react';
import { useSettings, useAppStore } from '../../store/useAppStore';
import notificationService from '../../services/notifications';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Settings: React.FC = () => {
  const settings = useSettings();
  const { updateSettings, isLoading } = useAppStore();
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

  const handleSave = async () => {
    try {
      await updateSettings(formData);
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

  const handleTestNotification = () => {
    notificationService.sendTestNotification();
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

  if (isLoading) {
    return <LoadingSpinner message="Saving settings..." />;
  }

  return (
    <div className="settings">
      <div className="settings-form">
        
        {/* Notifications Section */}
        <div className="settings-section">
          <h3>Notifications</h3>
          
          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                name="notificationsEnabled"
                checked={formData.notificationsEnabled}
                onChange={handleInputChange}
                className="form-checkbox"
              />
              Enable Notifications
            </label>
            <p className="form-help">
              Get notified when food items are about to expire
            </p>
          </div>

          {!notificationService.isSupported() && (
            <div className="warning-message">
              Notifications are not supported in this browser.
            </div>
          )}

          {notificationService.isSupported() && !notificationService.isEnabled() && (
            <div className="form-group">
              <button 
                className="btn btn-secondary"
                onClick={handleRequestNotificationPermission}
              >
                Enable Browser Notifications
              </button>
              <p className="form-help">
                Allow browser notifications to receive alerts even when the app is closed.
              </p>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="notificationLeadDays" className="form-label">
              Warning Days Before Expiry
            </label>
            <input
              type="number"
              id="notificationLeadDays"
              name="notificationLeadDays"
              value={formData.notificationLeadDays}
              onChange={handleInputChange}
              className="form-input"
              min="1"
              max="30"
            />
            <p className="form-help">
              Get notified this many days before items expire
            </p>
          </div>

          {formData.notificationsEnabled && notificationService.isEnabled() && (
            <div className="form-group">
              <button 
                className="btn btn-secondary"
                onClick={handleTestNotification}
              >
                Send Test Notification
              </button>
            </div>
          )}
        </div>

        {/* Defaults Section */}
        <div className="settings-section">
          <h3>Defaults</h3>
          
          <div className="form-group">
            <label htmlFor="defaultQuantity" className="form-label">
              Default Quantity
            </label>
            <input
              type="number"
              id="defaultQuantity"
              name="defaultQuantity"
              value={formData.defaultQuantity}
              onChange={handleInputChange}
              className="form-input"
              min="1"
            />
            <p className="form-help">
              Default quantity when adding new items
            </p>
          </div>
        </div>

        {/* Appearance Section */}
        <div className="settings-section">
          <h3>Appearance</h3>
          
          <div className="form-group">
            <label htmlFor="theme" className="form-label">
              Theme
            </label>
            <select
              id="theme"
              name="theme"
              value={formData.theme}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            <p className="form-help">
              Choose your preferred color scheme
            </p>
          </div>
        </div>

        {/* Language Section */}
        <div className="settings-section">
          <h3>Language</h3>
          
          <div className="form-group">
            <label htmlFor="language" className="form-label">
              Language
            </label>
            <select
              id="language"
              name="language"
              value={formData.language}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="it">Italiano</option>
            </select>
            <p className="form-help">
              Choose your preferred language
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="settings-actions">
          <button 
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!hasChanges}
          >
            Save Changes
          </button>
          <button 
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={!hasChanges}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings; 