import { FoodItem, NotificationSchedule } from '../types';
import { getNotificationDate, formatDisplayDate } from '../utils/dateUtils';
import databaseService from './database';

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  data?: any;
}

class NotificationService {
  private permission: NotificationPermission = 'default';
  private swRegistration: ServiceWorkerRegistration | null = null;

  constructor() {
    this.checkPermission();
    this.registerServiceWorker();
  }

  /**
   * Check current notification permission
   */
  private checkPermission(): void {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }

  /**
   * Register service worker for background notifications
   */
  private async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        this.swRegistration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', this.swRegistration);
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  /**
   * Request notification permission from user
   */
  async requestPermission(): Promise<NotificationPermission> {
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission();
      return this.permission;
    }
    return 'denied';
  }

  /**
   * Check if notifications are supported and permitted
   */
  isSupported(): boolean {
    return 'Notification' in window;
  }

  /**
   * Check if notifications are enabled
   */
  isEnabled(): boolean {
    return this.permission === 'granted';
  }

  /**
   * Show a notification
   */
  async showNotification(options: NotificationOptions): Promise<void> {
    if (!this.isEnabled()) {
      console.warn('Notifications not enabled');
      return;
    }

    try {
      if (this.swRegistration) {
        // Use service worker for background notifications
        await this.swRegistration.showNotification(options.title, {
          body: options.body,
          icon: options.icon || '/icons/icon-192x192.png',
          badge: options.badge || '/icons/icon-192x192.png',
          tag: options.tag,
          requireInteraction: options.requireInteraction || false,
          data: options.data,
          actions: [
            {
              action: 'view',
              title: 'View Item'
            },
            {
              action: 'dismiss',
              title: 'Dismiss'
            }
          ]
        } as NotificationOptions & { actions: Array<{ action: string; title: string }> });
      } else {
        // Fallback to regular notification
        new Notification(options.title, {
          body: options.body,
          icon: options.icon || '/icons/icon-192x192.png',
          tag: options.tag,
          data: options.data
        });
      }
    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  /**
   * Schedule a notification for a food item
   */
  async scheduleItemNotification(
    item: FoodItem,
    leadDays: number
  ): Promise<void> {
    const notificationDate = getNotificationDate(item.expiryDate, leadDays);
    const now = new Date();

    // Don't schedule notifications for past dates
    if (notificationDate <= now) {
      return;
    }

    const schedule: NotificationSchedule = {
      id: `${item.id}-${leadDays}d`,
      itemId: item.id,
      scheduledFor: notificationDate,
      type: leadDays === 0 ? 'expired' : 'expiring',
      sent: false
    };

    await databaseService.addNotificationSchedule(schedule);
  }

  /**
   * Cancel scheduled notifications for an item
   */
  async cancelItemNotifications(itemId: string): Promise<void> {
    const schedules = await databaseService.getNotificationSchedulesByItem(itemId);
    
    for (const schedule of schedules) {
      await databaseService.deleteNotificationSchedule(schedule.id);
    }
  }

  /**
   * Reschedule notifications for an item (when item is updated)
   */
  async rescheduleItemNotifications(
    item: FoodItem,
    leadDays: number
  ): Promise<void> {
    await this.cancelItemNotifications(item.id);
    await this.scheduleItemNotification(item, leadDays);
  }

  /**
   * Check for due notifications and send them
   */
  async processPendingNotifications(): Promise<void> {
    const now = new Date();
    const dueNotifications = await databaseService.getScheduledNotifications(now);
    
    for (const notification of dueNotifications) {
      if (notification.sent) continue;

      const item = await databaseService.getItem(notification.itemId);
      if (!item) {
        // Item was deleted, remove notification
        await databaseService.deleteNotificationSchedule(notification.id);
        continue;
      }

      await this.sendItemNotification(item, notification);
      
      // Mark as sent
      await databaseService.updateNotificationSchedule({
        ...notification,
        sent: true
      });
    }
  }

  /**
   * Send notification for a specific item
   */
  private async sendItemNotification(
    item: FoodItem,
    schedule: NotificationSchedule
  ): Promise<void> {
    const expiryDateStr = formatDisplayDate(item.expiryDate);
    
    let title: string;
    let body: string;

    if (schedule.type === 'expired') {
      title = '🚨 Food Expired!';
      body = `${item.name} expired on ${expiryDateStr}`;
    } else {
      title = '⚠️ Food Expiring Soon!';
      body = `${item.name} expires on ${expiryDateStr}`;
    }

    await this.showNotification({
      title,
      body,
      tag: `item-${item.id}`,
      requireInteraction: true,
      data: {
        itemId: item.id,
        type: schedule.type,
        url: `/dashboard?item=${item.id}`
      }
    });
  }

  /**
   * Setup periodic notification checking
   */
  startNotificationChecker(): void {
    // Check for notifications every minute
    setInterval(() => {
      this.processPendingNotifications();
    }, 60000);

    // Initial check
    this.processPendingNotifications();
  }

  /**
   * Show in-app notification (fallback for denied permissions)
   */
  showInAppNotification(message: string, type: 'info' | 'warning' | 'error' = 'info'): void {
    // This would integrate with a toast/banner component
    const event = new CustomEvent('show-in-app-notification', {
      detail: { message, type }
    });
    window.dispatchEvent(event);
  }

  /**
   * Test notification (for settings)
   */
  async sendTestNotification(): Promise<void> {
    if (!this.isEnabled()) {
      this.showInAppNotification('Please enable notifications first', 'warning');
      return;
    }

    await this.showNotification({
      title: '✅ Test Notification',
      body: 'NoWaste notifications are working correctly!',
      tag: 'test-notification'
    });
  }
}

export const notificationService = new NotificationService();
export default notificationService; 