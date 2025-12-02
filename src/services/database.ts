import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { FoodItem, AppSettings, NotificationSchedule, FoodCategory, ItemStatus, User } from '../types';

interface NoWasteDB extends DBSchema {
  users: {
    key: string;
    value: User;
    indexes: {
      'by-email': string;
    };
  };
  items: {
    key: string;
    value: FoodItem;
    indexes: {
      'by-user': string;
      'by-expiry': Date;
      'by-category': FoodCategory;
      'by-status': ItemStatus;
    };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
  notifications: {
    key: string;
    value: NotificationSchedule;
    indexes: {
      'by-item': string;
      'by-scheduled': Date;
    };
  };
}

const DB_NAME = 'nowaste-db';
const DB_VERSION = 3;

let dbInstance: IDBPDatabase<NoWasteDB> | null = null;

export const initDatabase = async (): Promise<IDBPDatabase<NoWasteDB>> => {
  if (dbInstance) return dbInstance;
  dbInstance = await openDB<NoWasteDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (db.objectStoreNames.contains('users')) db.deleteObjectStore('users');
      if (db.objectStoreNames.contains('items')) db.deleteObjectStore('items');
      if (db.objectStoreNames.contains('settings')) db.deleteObjectStore('settings');
      if (db.objectStoreNames.contains('notifications')) db.deleteObjectStore('notifications');

      const usersStore = db.createObjectStore('users', { keyPath: 'id' });
      usersStore.createIndex('by-email', 'email', { unique: true });

      const itemsStore = db.createObjectStore('items', { keyPath: 'id' });
      itemsStore.createIndex('by-user', 'userId');
      itemsStore.createIndex('by-expiry', 'expiryDate');
      itemsStore.createIndex('by-category', 'category');

      db.createObjectStore('settings', { keyPath: 'id' });

      const notificationsStore = db.createObjectStore('notifications', { keyPath: 'id' });
      notificationsStore.createIndex('by-item', 'itemId');
      notificationsStore.createIndex('by-scheduled', 'scheduledFor');
    },
  });
  return dbInstance;
};

const reviveFoodItemDates = (item: FoodItem): FoodItem => ({
  ...item,
  purchaseDate: item.purchaseDate ? new Date(item.purchaseDate) : undefined,
  expiryDate: new Date(item.expiryDate),
  createdAt: new Date(item.createdAt),
  updatedAt: new Date(item.updatedAt),
});

const reviveNotificationScheduleDates = (n: NotificationSchedule): NotificationSchedule => ({
  ...n,
  scheduledFor: new Date(n.scheduledFor),
});

export const databaseService = {
  async addUser(user: User): Promise<void> {
    const db = await initDatabase();
    await db.add('users', user);
  },
  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const db = await initDatabase();
      const user = await db.getFromIndex('users', 'by-email', email);
      return user;
    } catch {
      return undefined;
    }
  },
  async updateUser(user: User): Promise<void> {
    const db = await initDatabase();
    await db.put('users', user);
  },
  async deleteUser(id: string): Promise<void> {
    const db = await initDatabase();
    await db.delete('users', id);
  },

  async getAllItems(): Promise<FoodItem[]> {
    const db = await initDatabase();
    const items = await db.getAll('items');
    return items.map(reviveFoodItemDates);
  },
  async getItemsByUser(userId: string): Promise<FoodItem[]> {
    const db = await initDatabase();
    const items = await db.getAllFromIndex('items', 'by-user', userId);
    return items.map(reviveFoodItemDates);
  },
  async getItem(id: string): Promise<FoodItem | undefined> {
    const db = await initDatabase();
    const item = await db.get('items', id);
    return item ? reviveFoodItemDates(item) : undefined;
  },
  async addItem(item: FoodItem): Promise<void> {
    const db = await initDatabase();
    await db.add('items', item);
  },
  async updateItem(item: FoodItem): Promise<void> {
    const db = await initDatabase();
    await db.put('items', item);
  },
  async deleteItem(id: string): Promise<void> {
    const db = await initDatabase();
    const tx = db.transaction(['items', 'notifications'], 'readwrite');
    await tx.objectStore('items').delete(id);
    const notificationIndex = tx.objectStore('notifications').index('by-item');
    const notifications = await notificationIndex.getAll(id);
    for (const notification of notifications) {
      await tx.objectStore('notifications').delete(notification.id);
    }
    await tx.done;
  },
  async deleteItemsByUser(userId: string): Promise<void> {
    const db = await initDatabase();
    const items = await this.getItemsByUser(userId);
    const tx = db.transaction(['items', 'notifications'], 'readwrite');
    for (const item of items) {
      await tx.objectStore('items').delete(item.id);
      const notificationIndex = tx.objectStore('notifications').index('by-item');
      const notifications = await notificationIndex.getAll(item.id);
      for (const notification of notifications) {
        await tx.objectStore('notifications').delete(notification.id);
      }
    }
    await tx.done;
  },
  async getItemsByCategory(category: FoodCategory): Promise<FoodItem[]> {
    const db = await initDatabase();
    const items = await db.getAllFromIndex('items', 'by-category', category);
    return items.map(reviveFoodItemDates);
  },
  async getItemsByExpiry(startDate: Date, endDate: Date): Promise<FoodItem[]> {
    const db = await initDatabase();
    const tx = db.transaction('items', 'readonly');
    const store = tx.objectStore('items');
    const index = store.index('by-expiry');
    const range = IDBKeyRange.bound(startDate, endDate);
    const items = await index.getAll(range);
    return items.map(reviveFoodItemDates);
  },
  async getSettings(): Promise<AppSettings | null> {
    const db = await initDatabase();
    const settings = await db.get('settings', 'user-settings');
    if (settings) {
      const { id, ...appSettings } = settings as any;
      return appSettings as AppSettings;
    }
    return null;
  },
  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await initDatabase();
    await db.put('settings', { ...settings, id: 'user-settings' } as any);
  },
  async addNotificationSchedule(schedule: NotificationSchedule): Promise<void> {
    const db = await initDatabase();
    await db.add('notifications', schedule);
  },
  async updateNotificationSchedule(schedule: NotificationSchedule): Promise<void> {
    const db = await initDatabase();
    await db.put('notifications', schedule);
  },
  async deleteNotificationSchedule(id: string): Promise<void> {
    const db = await initDatabase();
    await db.delete('notifications', id);
  },
  async getNotificationSchedules(): Promise<NotificationSchedule[]> {
    const db = await initDatabase();
    const ns = await db.getAll('notifications');
    return ns.map(reviveNotificationScheduleDates);
  },
  async getNotificationSchedulesByItem(itemId: string): Promise<NotificationSchedule[]> {
    const db = await initDatabase();
    const ns = await db.getAllFromIndex('notifications', 'by-item', itemId);
    return ns.map(reviveNotificationScheduleDates);
  },
  async getScheduledNotifications(beforeDate: Date): Promise<NotificationSchedule[]> {
    const db = await initDatabase();
    const tx = db.transaction('notifications', 'readonly');
    const index = tx.objectStore('notifications').index('by-scheduled');
    const range = IDBKeyRange.upperBound(beforeDate);
    const ns = await index.getAll(range);
    return ns.map(reviveNotificationScheduleDates);
  },
  async migrateItemsToUsers(): Promise<void> {
    const db = await initDatabase();
    const adminUser = await this.getUserByEmail('admin@nowaste.com');
    if (!adminUser) return;
    const allItems = await db.getAll('items');
    const itemsToMigrate = allItems.filter(item => !item.userId);
    if (itemsToMigrate.length === 0) return;
    const tx = db.transaction('items', 'readwrite');
    for (const item of itemsToMigrate) {
      const updatedItem = { ...item, userId: adminUser.id };
      await tx.objectStore('items').put(updatedItem);
    }
    await tx.done;
  },
  async clearAllData(): Promise<void> {
    const db = await initDatabase();
    const tx = db.transaction(['items', 'settings', 'notifications'], 'readwrite');
    await Promise.all([
      tx.objectStore('items').clear(),
      tx.objectStore('settings').clear(),
      tx.objectStore('notifications').clear(),
    ]);
    await tx.done;
  },
  async exportData(): Promise<{
    items: FoodItem[];
    settings: AppSettings | null;
    notifications: NotificationSchedule[];
  }> {
    const [items, settings, notifications] = await Promise.all([
      this.getAllItems(),
      this.getSettings(),
      this.getNotificationSchedules(),
    ]);
    return { items, settings, notifications };
  },
  async importData(data: {
    items?: FoodItem[];
    settings?: AppSettings;
    notifications?: NotificationSchedule[];
  }): Promise<void> {
    const db = await initDatabase();
    const tx = db.transaction(['items', 'settings', 'notifications'], 'readwrite');
    if (data.items) {
      for (const item of data.items) {
        await tx.objectStore('items').put(item);
      }
    }
    if (data.settings) {
      await tx.objectStore('settings').put({ ...data.settings, id: 'user-settings' } as any);
    }
    if (data.notifications) {
      for (const notification of data.notifications) {
        await tx.objectStore('notifications').put(notification);
      }
    }
    await tx.done;
  },
};

export default databaseService;


