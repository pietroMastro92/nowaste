import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { 
  FoodItem, 
  AppSettings, 
  DashboardFilter, 
  AppStore,
  ItemStatus,
  AuthState 
} from '../types';
import databaseService from '../services/database';
import notificationService from '../services/notifications';
import authService from '../services/auth';
import { calculateItemStatus } from '../utils/dateUtils';

const DEFAULT_SETTINGS: AppSettings = {
  notificationLeadDays: 3,
  defaultQuantity: 1,
  language: 'en',
  notificationsEnabled: true,
  theme: 'system'
};

const DEFAULT_FILTER: DashboardFilter = {
  status: 'all',
  category: 'all',
  searchTerm: ''
};

export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Auth state
        auth: {
          isAuthenticated: false,
          currentUser: null,
          isLoading: false
        },

        // Initial state
        items: [],
        settings: DEFAULT_SETTINGS,
        isLoading: false,
        error: null,
        filter: DEFAULT_FILTER,
        sortBy: 'expiryDate',
        sortDirection: 'asc',

        // Auth Actions
        login: async (email: string, password: string) => {
          set(state => ({ 
            ...state, 
            auth: { ...state.auth, isLoading: true },
            error: null 
          }));
          
          try {
            const user = await authService.login(email, password);
            set(state => ({
              ...state,
              auth: {
                isAuthenticated: true,
                currentUser: user,
                isLoading: false
              }
            }));

            // Load user's items after successful login
            const { loadItems } = get();
            await loadItems();
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            set(state => ({
              ...state,
              auth: { ...state.auth, isLoading: false },
              error: errorMessage
            }));
            // Rethrow the error so the component can handle it
            throw new Error(errorMessage);
          }
        },

        register: async (email: string, alias: string, password: string) => {
          set(state => ({ 
            ...state, 
            auth: { ...state.auth, isLoading: true },
            error: null 
          }));
          
          try {
            const user = await authService.register(email, alias, password);
            set(state => ({
              ...state,
              auth: {
                isAuthenticated: true,
                currentUser: user,
                isLoading: false
              }
            }));

            // Load user's items after successful registration
            const { loadItems } = get();
            await loadItems();
          } catch (error) {
            set(state => ({
              ...state,
              auth: { ...state.auth, isLoading: false },
              error: error instanceof Error ? error.message : 'Registration failed'
            }));
          }
        },

        logout: () => {
          authService.logout();
          set(state => ({
            ...state,
            auth: {
              isAuthenticated: false,
              currentUser: null,
              isLoading: false
            },
            // Don't clear items - they stay in database for when user logs back in
            items: [],
            settings: DEFAULT_SETTINGS,
            filter: DEFAULT_FILTER
          }));
        },

        // Actions
        addItem: async (itemData) => {
          set({ isLoading: true, error: null });
          
          try {
            const { auth } = get();
            if (!auth.currentUser) {
              throw new Error('User must be logged in to add items');
            }

            const now = new Date();
            const item: FoodItem = {
              ...itemData,
              id: crypto.randomUUID(),
              userId: auth.currentUser.id, // Associate item with current user
              createdAt: now,
              updatedAt: now
            };

            await databaseService.addItem(item);
            
            // Schedule notifications
            const { settings } = get();
            if (settings.notificationsEnabled) {
              await notificationService.scheduleItemNotification(
                item, 
                settings.notificationLeadDays
              );
            }

            // Update store
            set(state => ({
              items: [...state.items, item],
              isLoading: false
            }));
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to add item',
              isLoading: false 
            });
          }
        },

        updateItem: async (id, updates) => {
          set({ isLoading: true, error: null });
          
          try {
            const { items, settings, auth } = get();
            const existingItem = items.find(item => item.id === id);
            
            if (!existingItem) {
              throw new Error('Item not found');
            }

            // Ensure user can only update their own items
            if (existingItem.userId !== auth.currentUser?.id) {
              throw new Error('You can only update your own items');
            }

            const updatedItem: FoodItem = {
              ...existingItem,
              ...updates,
              userId: existingItem.userId, // Preserve the userId
              updatedAt: new Date()
            };

            await databaseService.updateItem(updatedItem);

            // Reschedule notifications if expiry date changed
            if (updates.expiryDate && settings.notificationsEnabled) {
              await notificationService.rescheduleItemNotifications(
                updatedItem,
                settings.notificationLeadDays
              );
            }

            // Update store
            set(state => ({
              items: state.items.map(item => 
                item.id === id ? updatedItem : item
              ),
              isLoading: false
            }));
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to update item',
              isLoading: false 
            });
          }
        },

        deleteItem: async (id) => {
          set({ isLoading: true, error: null });
          
          try {
            const { items, auth } = get();
            const existingItem = items.find(item => item.id === id);
            
            if (!existingItem) {
              throw new Error('Item not found');
            }

            // Ensure user can only delete their own items
            if (existingItem.userId !== auth.currentUser?.id) {
              throw new Error('You can only delete your own items');
            }

            await databaseService.deleteItem(id);
            await notificationService.cancelItemNotifications(id);

            set(state => ({
              items: state.items.filter(item => item.id !== id),
              isLoading: false
            }));
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to delete item',
              isLoading: false 
            });
          }
        },

        loadItems: async () => {
          set({ isLoading: true, error: null });
          
          try {
            const { auth } = get();
            if (!auth.currentUser) {
              set({ items: [], isLoading: false });
              return;
            }

            // Load only items for the current user
            const items = await databaseService.getItemsByUser(auth.currentUser.id);
            set({ items, isLoading: false });
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to load items',
              isLoading: false 
            });
          }
        },

        updateSettings: async (settingsUpdate) => {
          set({ isLoading: true, error: null });
          
          try {
            const { settings, items } = get();
            const newSettings = { ...settings, ...settingsUpdate };
            
            await databaseService.saveSettings(newSettings);

            // If notification settings changed, reschedule all notifications
            if (settingsUpdate.notificationLeadDays !== undefined || 
                settingsUpdate.notificationsEnabled !== undefined) {
              
              if (newSettings.notificationsEnabled) {
                // Reschedule all item notifications
                for (const item of items) {
                  await notificationService.rescheduleItemNotifications(
                    item,
                    newSettings.notificationLeadDays
                  );
                }
              } else {
                // Cancel all notifications
                for (const item of items) {
                  await notificationService.cancelItemNotifications(item.id);
                }
              }
            }

            set({ settings: newSettings, isLoading: false });
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to update settings',
              isLoading: false 
            });
          }
        },

        setFilter: (filterUpdate) => {
          set(state => ({
            filter: { ...state.filter, ...filterUpdate }
          }));
        },

        setSorting: (sortBy, sortDirection) => {
          set({ sortBy, sortDirection });
        },

        clearError: () => {
          set({ error: null });
        }
      }),
      {
        name: 'nowaste-store',
        partialize: (state) => ({
          settings: state.settings,
          filter: state.filter,
          sortBy: state.sortBy,
          sortDirection: state.sortDirection
          // Auth state is handled by authService, not persisted here
        })
      }
    ),
    { name: 'nowaste-store' }
  )
);

// Selectors
export const useItems = () => useAppStore(state => state.items);
export const useSettings = () => useAppStore(state => state.settings);
export const useFilter = () => useAppStore(state => state.filter);
export const useSorting = () => useAppStore(state => ({ 
  sortBy: state.sortBy, 
  sortDirection: state.sortDirection 
}));
export const useIsLoading = () => useAppStore(state => state.isLoading);
export const useError = () => useAppStore(state => state.error);

// Computed selectors
export const useFilteredItems = () => {
  return useAppStore(state => {
    const { items, filter, sortBy, sortDirection, settings } = state;
    
    let filtered = items.filter(item => {
      // Status filter
      if (filter.status !== 'all') {
        const itemStatus = calculateItemStatus(item.expiryDate, settings.notificationLeadDays);
        if (itemStatus !== filter.status) return false;
      }

      // Category filter
      if (filter.category !== 'all' && item.category !== filter.category) {
        return false;
      }

      // Search filter
      if (filter.searchTerm) {
        const searchLower = filter.searchTerm.toLowerCase();
        return (
          item.name.toLowerCase().includes(searchLower) ||
          item.notes?.toLowerCase().includes(searchLower) ||
          item.barcode?.includes(filter.searchTerm)
        );
      }

      return true;
    });

    // Sort items
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
        case 'expiryDate':
          comparison = a.expiryDate.getTime() - b.expiryDate.getTime();
          break;
        case 'createdAt':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  });
};

export const useItemCounts = () => {
  return useAppStore(state => {
    const { items, settings } = state;
    
    const counts = {
      total: items.length,
      fresh: 0,
      expiring: 0,
      expired: 0
    };

    items.forEach(item => {
      const status = calculateItemStatus(item.expiryDate, settings.notificationLeadDays);
      switch (status) {
        case ItemStatus.FRESH:
          counts.fresh++;
          break;
        case ItemStatus.EXPIRING_SOON:
          counts.expiring++;
          break;
        case ItemStatus.EXPIRED:
          counts.expired++;
          break;
      }
    });

    return counts;
  });
};

// Initialize store
export const initializeStore = async () => {
  const store = useAppStore.getState();
  
  try {
    // Create default admin account if it doesn't exist
    await createDefaultAdminAccount();
    
    // Migrate existing items to be user-specific
    await databaseService.migrateItemsToUsers();
    
    // Check for existing session
    const currentUser = authService.getCurrentSession();
    if (currentUser) {
      useAppStore.setState(state => ({
        ...state,
        auth: {
          ...state.auth,
          isAuthenticated: true,
          currentUser
        }
      }));

      // Load settings from database
      const settings = await databaseService.getSettings();
      if (settings) {
        useAppStore.setState(state => ({ ...state, settings }));
      } else {
        // Save default settings
        await databaseService.saveSettings(DEFAULT_SETTINGS);
      }

      // Load items
      await store.loadItems();

      // Start notification checker
      notificationService.startNotificationChecker();
    }
  } catch (error) {
    console.error('Failed to initialize store:', error);
  }
};

// Create default admin account for testing
const createDefaultAdminAccount = async () => {
  try {
    console.log('🔧 Creating default admin account...');
    const adminEmail = 'admin@nowaste.com';
    const existingAdmin = await databaseService.getUserByEmail(adminEmail);
    
    console.log('🔍 Existing admin check:', existingAdmin ? 'FOUND' : 'NOT FOUND');
    
    if (!existingAdmin) {
      const adminPassword = 'Admin123!';
      const hashedPassword = authService.hashPassword(adminPassword);
      
      const adminUser = {
        id: 'admin-user-id',
        email: adminEmail,
        alias: 'Admin User',
        password: hashedPassword,
        createdAt: new Date()
      };
      
      console.log('👤 Creating admin user with hash:', hashedPassword);
      await databaseService.addUser(adminUser);
      
      // Verify creation
      const verifyUser = await databaseService.getUserByEmail(adminEmail);
      console.log('✅ Admin account created and verified:', verifyUser ? 'SUCCESS' : 'FAILED');
      console.log('📧 Email: admin@nowaste.com');
      console.log('🔑 Password: Admin123!');
    } else {
      console.log('ℹ️ Admin account already exists');
    }
  } catch (error) {
    console.error('❌ Error creating admin account:', error);
  }
}; 