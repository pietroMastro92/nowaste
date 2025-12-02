export interface FoodItem {
  id: string;
  userId: string; // Associate item with specific user
  name: string;
  barcode?: string;
  quantity: number;
  unit?: UnitOfMeasure;
  category: FoodCategory;
  purchaseDate?: Date;
  expiryDate: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum FoodCategory {
  DAIRY = 'dairy',
  MEAT = 'meat',
  VEGETABLES = 'vegetables',
  FRUITS = 'fruits',
  GRAINS = 'grains',
  BEVERAGES = 'beverages',
  SNACKS = 'snacks',
  FROZEN = 'frozen',
  CANNED = 'canned',
  OTHER = 'other'
}

export interface User {
  id: string;
  email: string;
  alias: string;
  password: string; // Hashed in real app
  createdAt: Date;
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
  isLoading: boolean;
}

export interface AppSettings {
  notificationLeadDays: number;
  defaultQuantity: number;
  language: string;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface NotificationSchedule {
  id: string;
  itemId: string;
  scheduledFor: Date;
  type: 'expiring' | 'expired';
  sent: boolean;
}

export enum ItemStatus {
  FRESH = 'fresh',
  EXPIRING_SOON = 'expiring_soon',
  EXPIRED = 'expired'
}

export interface DashboardFilter {
  status: ItemStatus | 'all';
  category: FoodCategory | 'all';
  searchTerm: string;
}

export interface BarcodeResult {
  text: string;
  format: string;
}

export type SortOption = 'expiryDate' | 'name' | 'category' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export type UnitOfMeasure = 'g' | 'kg' | 'oz' | 'lb' | 'ml' | 'l' | 'pcs';

export interface AppStore {
  // Auth State
  auth: AuthState;
  
  // Data
  items: FoodItem[];
  settings: AppSettings;
  
  // UI State
  isLoading: boolean;
  error: string | null;
  filter: DashboardFilter;
  sortBy: SortOption;
  sortDirection: SortDirection;
  
  // Auth Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, alias: string, password: string) => Promise<void>;
  logout: () => void;
  
  // Actions
  addItem: (item: Omit<FoodItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateItem: (id: string, updates: Partial<FoodItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  loadItems: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setFilter: (filter: Partial<DashboardFilter>) => void;
  setSorting: (sortBy: SortOption, direction: SortDirection) => void;
  clearError: () => void;
}

export interface DatabaseSchema {
  items: {
    key: string;
    value: FoodItem;
    indexes: {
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


