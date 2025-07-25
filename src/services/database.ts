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
      'by-user': string; // Index items by userId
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
const DB_VERSION = 3; // Increment version to trigger migration

let dbInstance: IDBPDatabase<NoWasteDB> | null = null;

export const initDatabase = async (): Promise<IDBPDatabase<NoWasteDB>> => {
  if (dbInstance) return dbInstance;

  try {
    console.log('🗄️ Initializing IndexedDB...');
    
    dbInstance = await openDB<NoWasteDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion) {
        console.log(`🔄 Upgrading database from version ${oldVersion} to ${newVersion}`);
        
        // Clear existing stores if they exist
        if (db.objectStoreNames.contains('users')) {
          db.deleteObjectStore('users');
        }
        if (db.objectStoreNames.contains('items')) {
          db.deleteObjectStore('items');
        }
        if (db.objectStoreNames.contains('settings')) {
          db.deleteObjectStore('settings');
        }
        if (db.objectStoreNames.contains('notifications')) {
          db.deleteObjectStore('notifications');
        }
        
        // Users store
        console.log('📁 Creating users store...');
        const usersStore = db.createObjectStore('users', { keyPath: 'id' });
        usersStore.createIndex('by-email', 'email', { unique: true });
        
        // Items store
        console.log('📁 Creating items store...');
        const itemsStore = db.createObjectStore('items', { keyPath: 'id' });
        itemsStore.createIndex('by-user', 'userId'); // Add new index
        itemsStore.createIndex('by-expiry', 'expiryDate');
        itemsStore.createIndex('by-category', 'category');
        
        // Settings store
        console.log('📁 Creating settings store...');
        db.createObjectStore('settings', { keyPath: 'id' });
        
        // Notifications store
        console.log('📁 Creating notifications store...');
        const notificationsStore = db.createObjectStore('notifications', { keyPath: 'id' });
        notificationsStore.createIndex('by-item', 'itemId');
        notificationsStore.createIndex('by-scheduled', 'scheduledFor');
        
        console.log('✅ Database schema created successfully');
      },
      blocked() {
        console.warn('⚠️ Database upgrade blocked by another tab');
      },
      blocking() {
        console.warn('⚠️ This tab is blocking database upgrade');
      },
    });

    console.log('✅ IndexedDB initialized successfully');
    return dbInstance;
  } catch (error) {
    console.error('❌ Failed to initialize IndexedDB:', error);
    throw new Error(`Database initialization failed: ${error}`);
  }
};

export const databaseService = {
  // User operations
  async addUser(user: User): Promise<void> {
    const db = await initDatabase();
    await db.add('users', user);
  },

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const db = await initDatabase();
      console.log('🔍 Database: Looking up user by email:', email);
      const user = await db.getFromIndex('users', 'by-email', email);
      console.log('👤 Database: User found:', user ? 'YES' : 'NO');
      if (user) {
        console.log('👤 Database: User details:', { 
          id: user.id, 
          email: user.email, 
          alias: user.alias 
        });
      }
      return user;
    } catch (error) {
      console.error('❌ Database error in getUserByEmail:', error);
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

  // Items operations
  async getAllItems(): Promise<FoodItem[]> {
    const db = await initDatabase();
    return db.getAll('items');
  },

  async getItemsByUser(userId: string): Promise<FoodItem[]> {
    const db = await initDatabase();
    return db.getAllFromIndex('items', 'by-user', userId);
  },

  async getItem(id: string): Promise<FoodItem | undefined> {
    const db = await initDatabase();
    return db.get('items', id);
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
    
    // Delete item
    await tx.objectStore('items').delete(id);
    
    // Delete related notifications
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
      // Delete item
      await tx.objectStore('items').delete(item.id);
      
      // Delete related notifications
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
    return db.getAllFromIndex('items', 'by-category', category);
  },

  async getItemsByExpiry(startDate: Date, endDate: Date): Promise<FoodItem[]> {
    const db = await initDatabase();
    const tx = db.transaction('items', 'readonly');
    const store = tx.objectStore('items');
    const index = store.index('by-expiry');
    
    const range = IDBKeyRange.bound(startDate, endDate);
    return index.getAll(range);
  },

  // Settings operations
  async getSettings(): Promise<AppSettings | null> {
    const db = await initDatabase();
    const settings = await db.get('settings', 'user-settings');
    if (settings) {
      // Remove the id field before returning
      const { id, ...appSettings } = settings as any;
      return appSettings as AppSettings;
    }
    return null;
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await initDatabase();
    await db.put('settings', { ...settings, id: 'user-settings' } as any);
  },

  // Notifications operations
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
    return db.getAll('notifications');
  },

  async getNotificationSchedulesByItem(itemId: string): Promise<NotificationSchedule[]> {
    const db = await initDatabase();
    return db.getAllFromIndex('notifications', 'by-item', itemId);
  },

  async getScheduledNotifications(beforeDate: Date): Promise<NotificationSchedule[]> {
    const db = await initDatabase();
    const tx = db.transaction('notifications', 'readonly');
    const index = tx.objectStore('notifications').index('by-scheduled');
    
    const range = IDBKeyRange.upperBound(beforeDate);
    return index.getAll(range);
  },

  // Migration operations
  async migrateItemsToUsers(): Promise<void> {
    const db = await initDatabase();
    
    // Get admin user
    const adminUser = await this.getUserByEmail('admin@nowaste.com');
    if (!adminUser) {
      console.warn('⚠️ No admin user found for migration');
      return;
    }

    // Get all items that don't have a userId
    const allItems = await db.getAll('items');
    const itemsToMigrate = allItems.filter(item => !item.userId);
    
    if (itemsToMigrate.length === 0) {
      console.log('✅ No items need migration');
      return;
    }

    console.log(`🔄 Migrating ${itemsToMigrate.length} items to admin user`);
    
    const tx = db.transaction('items', 'readwrite');
    for (const item of itemsToMigrate) {
      const updatedItem = { ...item, userId: adminUser.id };
      await tx.objectStore('items').put(updatedItem);
    }
    await tx.done;
    
    console.log('✅ Items migration completed');
  },

  // Utility operations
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