import { User } from '../types';
import databaseService from './database';

export class AuthService {
  private static readonly SESSION_KEY = 'nowaste-session';

  /**
   * Simple hash function for password (for demo purposes only)
   * In a real app, use proper hashing like bcrypt
   */
  hashPassword(password: string): string {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  /**
   * Register a new user
   */
  async register(email: string, alias: string, password: string): Promise<User> {
    // Check if user already exists
    const existingUser = await this.getUserByEmail(email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const user: User = {
      id: crypto.randomUUID(),
      email: email.toLowerCase().trim(),
      alias: alias.trim(),
      password: this.hashPassword(password),
      createdAt: new Date()
    };

    await databaseService.addUser(user);
    this.setSession(user);
    return user;
  }

  /**
   * Login user with email and password
   */
  async login(email: string, password: string): Promise<User> {
    console.log('🔐 Auth service login called with email:', email);
    
    const user = await this.getUserByEmail(email.toLowerCase().trim());
    console.log('👤 User found:', user ? 'YES' : 'NO');
    
    if (!user) {
      console.log('❌ No user found with email:', email);
      throw new Error('Invalid email or password');
    }

    const hashedPassword = this.hashPassword(password);
    console.log('🔒 Password hash comparison:', {
      storedHash: user.password,
      providedHash: hashedPassword,
      match: user.password === hashedPassword
    });
    
    if (user.password !== hashedPassword) {
      console.log('❌ Password mismatch');
      throw new Error('Invalid email or password');
    }

    this.setSession(user);
    console.log('✅ Login successful, session set');
    return user;
  }

  /**
   * Logout current user
   */
  logout(): void {
    localStorage.removeItem(AuthService.SESSION_KEY);
  }

  /**
   * Get current session
   */
  getCurrentSession(): User | null {
    try {
      const session = localStorage.getItem(AuthService.SESSION_KEY);
      if (!session) return null;
      
      const user = JSON.parse(session);
      // Convert date strings back to Date objects
      user.createdAt = new Date(user.createdAt);
      return user;
    } catch (error) {
      console.error('Failed to parse session:', error);
      this.logout();
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.getCurrentSession() !== null;
  }

  /**
   * Set user session
   */
  private setSession(user: User): void {
    localStorage.setItem(AuthService.SESSION_KEY, JSON.stringify(user));
  }

  /**
   * Get user by email
   */
  private async getUserByEmail(email: string): Promise<User | null> {
    const user = await databaseService.getUserByEmail(email);
    return user || null;
  }

  /**
   * Validate email format
   */
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate password strength
   */
  validatePassword(password: string): { valid: boolean; message?: string } {
    if (password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters long' };
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])/.test(password)) {
      return { valid: false, message: 'Password must contain both uppercase and lowercase letters' };
    }
    if (!/\d/.test(password)) {
      return { valid: false, message: 'Password must contain at least one number' };
    }
    return { valid: true };
  }
}

export const authService = new AuthService();
export default authService; 