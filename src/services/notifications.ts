import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/api/notification';
import { FoodItem, NotificationSchedule } from '../types';
import { getNotificationDate, formatDisplayDate } from '../utils/dateUtils';
import databaseService from './database';

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  requireInteraction?: boolean;
  data?: any;
}

class NotificationService {
  private permission: NotificationPermission = 'default';

  constructor() {
    this.checkPermission();
  }

  private async checkPermission(): Promise<void> {
    const granted = await isPermissionGranted();
    this.permission = granted ? 'granted' : 'denied';
  }

  async requestPermission(): Promise<NotificationPermission> {
    const granted = await isPermissionGranted();
    if (granted) {
      this.permission = 'granted';
      return 'granted';
    }
    const permission = await requestPermission();
    this.permission = permission;
    return permission;
  }

  isSupported(): boolean {
    return true; // Tauri supports notifications via API
  }

  isEnabled(): boolean {
    return this.permission === 'granted';
  }

  async showNotification(options: NotificationOptions): Promise<void> {
    if (!this.isEnabled()) return;
    await sendNotification({
      title: options.title,
      body: options.body,
    });
  }

  async scheduleItemNotification(
    item: FoodItem,
    leadDays: number
  ): Promise<void> {
    const notificationDate = getNotificationDate(item.expiryDate, leadDays);
    const now = new Date();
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

  async cancelItemNotifications(itemId: string): Promise<void> {
    const schedules = await databaseService.getNotificationSchedulesByItem(itemId);
    for (const schedule of schedules) {
      await databaseService.deleteNotificationSchedule(schedule.id);
    }
  }

  async rescheduleItemNotifications(
    item: FoodItem,
    leadDays: number
  ): Promise<void> {
    await this.cancelItemNotifications(item.id);
    await this.scheduleItemNotification(item, leadDays);
  }

  async processPendingNotifications(): Promise<void> {
    const now = new Date();
    const dueNotifications = await databaseService.getScheduledNotifications(now);
    
    for (const notification of dueNotifications) {
      if (notification.sent) continue;
      const item = await databaseService.getItem(notification.itemId);
      if (!item) {
        await databaseService.deleteNotificationSchedule(notification.id);
        continue;
      }
      await this.sendItemNotification(item, notification);
      await databaseService.updateNotificationSchedule({
        ...notification,
        sent: true
      });
    }
  }

  private async sendItemNotification(
    item: FoodItem,
    schedule: NotificationSchedule
  ): Promise<void> {
    const expiryDateStr = formatDisplayDate(item.expiryDate);
    let title: string;
    let body: string;
    if (schedule.type === 'expired') {
      title = 'Food Expired!';
      body = `${item.name} expired on ${expiryDateStr}`;
    } else {
      title = 'Food Expiring Soon!';
      body = `${item.name} expires on ${expiryDateStr}`;
    }
    await this.showNotification({ title, body });
  }

  startNotificationChecker(): void {
    setInterval(() => {
      this.processPendingNotifications();
    }, 60000);
    this.processPendingNotifications();
  }

  showInAppNotification(message: string, _type: 'info' | 'warning' | 'error' = 'info'): void {
    const event = new CustomEvent('show-in-app-notification', {
      detail: { message, type: _type }
    });
    window.dispatchEvent(event);
  }

  async sendTestNotification(): Promise<void> {
    if (!this.isEnabled()) {
      this.showInAppNotification('Please enable notifications first', 'warning');
      return;
    }
    await this.showNotification({
      title: 'Test Notification',
      body: 'NoWaste notifications are working correctly!'
    });
  }
}

export const notificationService = new NotificationService();
export default notificationService;


