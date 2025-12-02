import { User } from '../types';
import databaseService from './database';

export class AuthService {
  private static readonly SESSION_KEY = 'nowaste-session';

  hashPassword(password: string): string {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString();
  }

  async register(email: string, alias: string, password: string): Promise<User> {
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

  async login(email: string, password: string): Promise<User> {
    const user = await this.getUserByEmail(email.toLowerCase().trim());
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const hashedPassword = this.hashPassword(password);
    if (user.password !== hashedPassword) {
      throw new Error('Invalid email or password');
    }

    this.setSession(user);
    return user;
  }

  logout(): void {
    localStorage.removeItem(AuthService.SESSION_KEY);
  }

  getCurrentSession(): User | null {
    try {
      const session = localStorage.getItem(AuthService.SESSION_KEY);
      if (!session) return null;
      const user = JSON.parse(session);
      user.createdAt = new Date(user.createdAt);
      return user;
    } catch (error) {
      this.logout();
      return null;
    }
  }

  isAuthenticated(): boolean {
    return this.getCurrentSession() !== null;
  }

  private setSession(user: User): void {
    localStorage.setItem(AuthService.SESSION_KEY, JSON.stringify(user));
  }

  private async getUserByEmail(email: string): Promise<User | null> {
    const user = await databaseService.getUserByEmail(email);
    return user || null;
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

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


