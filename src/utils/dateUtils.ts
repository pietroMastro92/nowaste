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

const coerceToDate = (value: unknown): Date | null => {
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
};

export const calculateItemStatus = (
  expiryDate: Date | string | number,
  notificationLeadDays: number = 3
): ItemStatus => {
  const today = startOfDay(new Date());
  const coerced = coerceToDate(expiryDate);
  if (!coerced) return ItemStatus.FRESH;
  const expiry = startOfDay(coerced);
  const warningDate = subDays(expiry, notificationLeadDays);

  if (isBefore(expiry, today)) {
    return ItemStatus.EXPIRED;
  }

  if (isBefore(warningDate, today) || isToday(expiry)) {
    return ItemStatus.EXPIRING_SOON;
  }

  return ItemStatus.FRESH;
};

export const getDaysUntilExpiry = (expiryDate: Date | string | number): number => {
  const today = startOfDay(new Date());
  const coerced = coerceToDate(expiryDate);
  if (!coerced) return 0;
  const expiry = startOfDay(coerced);
  return differenceInDays(expiry, today);
};

export const formatDisplayDate = (date: Date | string | number): string => {
  const coerced = coerceToDate(date);
  if (!coerced) return '';
  return format(coerced, DISPLAY_DATE_FORMAT);
};

export const formatInputDate = (date: Date): string => {
  return format(date, DATE_FORMAT);
};

export const parseInputDate = (dateString: string): Date => {
  return parseISO(dateString);
};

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

export const isValidDate = (date: Date): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};

export const getTodayRange = (): { start: Date; end: Date } => {
  const today = new Date();
  return {
    start: startOfDay(today),
    end: endOfDay(today),
  };
};

export const getNotificationDate = (
  expiryDate: Date,
  leadDays: number
): Date => {
  return subDays(startOfDay(expiryDate), leadDays);
};

export const shouldSendNotification = (
  expiryDate: Date,
  leadDays: number,
  lastNotificationDate?: Date
): boolean => {
  const notificationDate = getNotificationDate(expiryDate, leadDays);
  const now = new Date();
  
  if (isBefore(notificationDate, now) || isToday(notificationDate)) {
    if (!lastNotificationDate || !isToday(lastNotificationDate)) {
      return true;
    }
  }
  
  return false;
};

export const sortByExpiryDate = (items: { expiryDate: Date }[], ascending = true) => {
  return [...items].sort((a, b) => {
    const comparison = a.expiryDate.getTime() - b.expiryDate.getTime();
    return ascending ? comparison : -comparison;
  });
};

export const filterItemsByStatus = <T extends { expiryDate: Date }>(
  items: T[],
  status: ItemStatus,
  notificationLeadDays: number = 3
): T[] => {
  return items.filter(item => 
    calculateItemStatus(item.expiryDate, notificationLeadDays) === status
  );
};

export const getDefaultExpiryDate = (): Date => {
  return addDays(new Date(), 7);
};


