import { describe, it, expect } from 'vitest';
import {
  calculateItemStatus,
  getDaysUntilExpiry,
  formatDisplayDate,
  getRelativeDateString,
  shouldSendNotification,
  isValidDate
} from '../dateUtils';
import { ItemStatus } from '../../types';

describe('dateUtils', () => {
  describe('calculateItemStatus', () => {
    it('should return EXPIRED for past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const status = calculateItemStatus(yesterday, 3);
      expect(status).toBe(ItemStatus.EXPIRED);
    });

    it('should return EXPIRING_SOON for dates within lead time', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const status = calculateItemStatus(tomorrow, 3);
      expect(status).toBe(ItemStatus.EXPIRING_SOON);
    });

    it('should return FRESH for dates beyond lead time', () => {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      const status = calculateItemStatus(nextWeek, 3);
      expect(status).toBe(ItemStatus.FRESH);
    });
  });

  describe('getDaysUntilExpiry', () => {
    it('should return negative number for expired items', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const days = getDaysUntilExpiry(yesterday);
      expect(days).toBeLessThan(0);
    });

    it('should return 0 for items expiring today', () => {
      const today = new Date();
      
      const days = getDaysUntilExpiry(today);
      expect(days).toBe(0);
    });

    it('should return positive number for future dates', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const days = getDaysUntilExpiry(tomorrow);
      expect(days).toBeGreaterThan(0);
    });
  });

  describe('formatDisplayDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15');
      const formatted = formatDisplayDate(date);
      
      expect(formatted).toMatch(/Jan 15, 2024/);
    });
  });

  describe('getRelativeDateString', () => {
    it('should return "Expires today" for today', () => {
      const today = new Date();
      const result = getRelativeDateString(today);
      
      expect(result).toBe('Expires today');
    });

    it('should return "Expires tomorrow" for tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const result = getRelativeDateString(tomorrow);
      
      expect(result).toBe('Expires tomorrow');
    });

    it('should return expired message for past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = getRelativeDateString(yesterday);
      
      expect(result).toBe('Expired yesterday');
    });
  });

  describe('shouldSendNotification', () => {
    it('should return true when notification date has passed', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const shouldSend = shouldSendNotification(tomorrow, 2);
      expect(shouldSend).toBe(true);
    });

    it('should return false when notification date has not passed', () => {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      const shouldSend = shouldSendNotification(nextWeek, 3);
      expect(shouldSend).toBe(false);
    });

    it('should return false if notification was already sent today', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const today = new Date();
      
      const shouldSend = shouldSendNotification(tomorrow, 2, today);
      expect(shouldSend).toBe(false);
    });
  });

  describe('isValidDate', () => {
    it('should return true for valid dates', () => {
      const date = new Date('2024-01-15');
      expect(isValidDate(date)).toBe(true);
    });

    it('should return false for invalid dates', () => {
      const invalidDate = new Date('invalid');
      expect(isValidDate(invalidDate)).toBe(false);
    });
  });
}); 