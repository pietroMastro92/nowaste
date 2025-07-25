import {
  differenceInDays,
  isBefore,
  isToday,
  format,
  parseISO,
  startOfDay,
  endOfDay,
  addDays,
  subDays,
} from 'date-fns';
import { ItemStatus } from '../types';

export const DATE_FORMAT = 'yyyy-MM-dd';
export const DISPLAY_DATE_FORMAT = 'MMM dd, yyyy';
export const RELATIVE_DATE_FORMAT = 'MMM dd';

/**
 * Calculate the status of a food item based on its expiry date
 */
export const calculateItemStatus = (
  expiryDate: Date,
  notificationLeadDays: number = 3
): ItemStatus => {
  const today = startOfDay(new Date());
  const expiry = startOfDay(expiryDate);
  const warningDate = subDays(expiry, notificationLeadDays);

  if (isBefore(expiry, today)) {
    return ItemStatus.EXPIRED;
  }

  if (isBefore(warningDate, today) || isToday(expiry)) {
    return ItemStatus.EXPIRING_SOON;
  }

  return ItemStatus.FRESH;
};

/**
 * Get the number of days until expiry (negative if expired)
 */
export const getDaysUntilExpiry = (expiryDate: Date): number => {
  const today = startOfDay(new Date());
  const expiry = startOfDay(expiryDate);
  return differenceInDays(expiry, today);
};

/**
 * Format a date for display in the UI
 */
export const formatDisplayDate = (date: Date): string => {
  return format(date, DISPLAY_DATE_FORMAT);
};

/**
 * Format a date for input fields
 */
export const formatInputDate = (date: Date): string => {
  return format(date, DATE_FORMAT);
};

/**
 * Parse a date string from input fields
 */
export const parseInputDate = (dateString: string): Date => {
  return parseISO(dateString);
};

/**
 * Get a human-readable relative date string
 */
export const getRelativeDateString = (date: Date): string => {
  const daysUntil = getDaysUntilExpiry(date);
  
  if (daysUntil < 0) {
    const daysExpired = Math.abs(daysUntil);
    return daysExpired === 1 ? 'Expired yesterday' : `Expired ${daysExpired} days ago`;
  }
  
  if (daysUntil === 0) {
    return 'Expires today';
  }
  
  if (daysUntil === 1) {
    return 'Expires tomorrow';
  }
  
  if (daysUntil <= 7) {
    return `Expires in ${daysUntil} days`;
  }
  
  return `Expires ${format(date, RELATIVE_DATE_FORMAT)}`;
};

/**
 * Get the color class for an item based on its status
 */
export const getStatusColor = (status: ItemStatus): string => {
  switch (status) {
    case ItemStatus.EXPIRED:
      return 'status-expired';
    case ItemStatus.EXPIRING_SOON:
      return 'status-expiring';
    case ItemStatus.FRESH:
      return 'status-fresh';
    default:
      return 'status-fresh';
  }
};

/**
 * Get the status text for display
 */
export const getStatusText = (status: ItemStatus): string => {
  switch (status) {
    case ItemStatus.EXPIRED:
      return 'Expired';
    case ItemStatus.EXPIRING_SOON:
      return 'Expiring Soon';
    case ItemStatus.FRESH:
      return 'Fresh';
    default:
      return 'Fresh';
  }
};

/**
 * Check if a date is valid
 */
export const isValidDate = (date: Date): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};

/**
 * Get the start and end of today
 */
export const getTodayRange = (): { start: Date; end: Date } => {
  const today = new Date();
  return {
    start: startOfDay(today),
    end: endOfDay(today),
  };
};

/**
 * Get items that should trigger notifications
 */
export const getNotificationDate = (
  expiryDate: Date,
  leadDays: number
): Date => {
  return subDays(startOfDay(expiryDate), leadDays);
};

/**
 * Check if a notification should be sent for an item
 */
export const shouldSendNotification = (
  expiryDate: Date,
  leadDays: number,
  lastNotificationDate?: Date
): boolean => {
  const notificationDate = getNotificationDate(expiryDate, leadDays);
  const now = new Date();
  
  // Should send if notification date has passed
  if (isBefore(notificationDate, now) || isToday(notificationDate)) {
    // Only send if we haven't sent one today
    if (!lastNotificationDate || !isToday(lastNotificationDate)) {
      return true;
    }
  }
  
  return false;
};

/**
 * Sort items by expiry date
 */
export const sortByExpiryDate = (items: { expiryDate: Date }[], ascending = true) => {
  return [...items].sort((a, b) => {
    const comparison = a.expiryDate.getTime() - b.expiryDate.getTime();
    return ascending ? comparison : -comparison;
  });
};

/**
 * Filter items by status
 */
export const filterItemsByStatus = <T extends { expiryDate: Date }>(
  items: T[],
  status: ItemStatus,
  notificationLeadDays: number = 3
): T[] => {
  return items.filter(item => 
    calculateItemStatus(item.expiryDate, notificationLeadDays) === status
  );
};

/**
 * Get the default expiry date (7 days from now)
 */
export const getDefaultExpiryDate = (): Date => {
  return addDays(new Date(), 7);
}; 