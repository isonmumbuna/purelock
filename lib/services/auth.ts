import * as Crypto from 'expo-crypto';
import { storageService } from './storage';

/**
 * Authentication service for password management and verification
 * Uses crypto hashing for secure password storage
 */

export interface AuthState {
  isLocked: boolean;
  passwordSet: boolean;
  biometricEnabled: boolean;
  lockAttempts: number;
  lockTimeout: number | null;
}

export const authService = {
  /**
   * Hash a password using SHA-256
   */
  async hashPassword(password: string): Promise<string> {
    try {
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password
      );
      return hash;
    } catch (error) {
      console.error('Error hashing password:', error);
      throw new Error('Failed to hash password');
    }
  },

  /**
   * Verify a password against stored hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      const passwordHash = await this.hashPassword(password);
      return passwordHash === hash;
    } catch (error) {
      console.error('Error verifying password:', error);
      return false;
    }
  },

  /**
   * Set initial password
   */
  async setPassword(password: string): Promise<void> {
    try {
      // Validate password strength
      if (password.length < 4) {
        throw new Error('Password must be at least 4 characters');
      }

      const hash = await this.hashPassword(password);
      await storageService.setPasswordHash(hash);
      await storageService.setLockAttempts(0);
    } catch (error) {
      console.error('Error setting password:', error);
      throw error;
    }
  },

  /**
   * Change password
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      const currentHash = await storageService.getPasswordHash();
      if (!currentHash) {
        throw new Error('No password set');
      }

      const isValid = await this.verifyPassword(oldPassword, currentHash);
      if (!isValid) {
        throw new Error('Current password is incorrect');
      }

      if (newPassword.length < 4) {
        throw new Error('New password must be at least 4 characters');
      }

      const newHash = await this.hashPassword(newPassword);
      await storageService.setPasswordHash(newHash);
      await storageService.setLockAttempts(0);
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  },

  /**
   * Verify password and handle lock attempts
   */
  async verifyPasswordWithAttempts(password: string): Promise<boolean> {
    try {
      const currentHash = await storageService.getPasswordHash();
      if (!currentHash) {
        throw new Error('No password set');
      }

      // Check if account is locked
      const lockTimeout = await storageService.getLockTimeout();
      if (lockTimeout !== null && lockTimeout > Date.now()) {
        throw new Error('Account locked. Try again later.');
      }

      // Verify password
      const isValid = await this.verifyPassword(password, currentHash);

      if (!isValid) {
        // Increment failed attempts
        const attempts = await storageService.getLockAttempts();
        const newAttempts = attempts + 1;
        await storageService.setLockAttempts(newAttempts);

        // Lock account after 5 failed attempts
        if (newAttempts >= 5) {
          const lockUntil = Date.now() + 5 * 60 * 1000; // 5 minutes
          await storageService.setLockTimeout(lockUntil);
          throw new Error('Too many failed attempts. Account locked for 5 minutes.');
        }

        throw new Error(`Incorrect password. ${5 - newAttempts} attempts remaining.`);
      }

      // Reset attempts on successful verification
      await storageService.setLockAttempts(0);
      await storageService.remove('@purelock:lock_timeout');
      return true;
    } catch (error) {
      console.error('Error verifying password:', error);
      throw error;
    }
  },

  /**
   * Get current authentication state
   */
  async getAuthState(): Promise<AuthState> {
    try {
      const passwordHash = await storageService.getPasswordHash();
      const biometricEnabled = await storageService.getBiometricEnabled();
      const lockAttempts = await storageService.getLockAttempts();
      const lockTimeout = await storageService.getLockTimeout();

      const isLocked = lockTimeout ? lockTimeout > Date.now() : false;

      return {
        isLocked,
        passwordSet: !!passwordHash,
        biometricEnabled,
        lockAttempts,
        lockTimeout: isLocked ? lockTimeout : null,
      };
    } catch (error) {
      console.error('Error getting auth state:', error);
      return {
        isLocked: false,
        passwordSet: false,
        biometricEnabled: false,
        lockAttempts: 0,
        lockTimeout: null,
      };
    }
  },

  /**
   * Enable biometric authentication
   */
  async enableBiometric(): Promise<void> {
    try {
      await storageService.setBiometricEnabled(true);
    } catch (error) {
      console.error('Error enabling biometric:', error);
      throw error;
    }
  },

  /**
   * Disable biometric authentication
   */
  async disableBiometric(): Promise<void> {
    try {
      await storageService.setBiometricEnabled(false);
    } catch (error) {
      console.error('Error disabling biometric:', error);
      throw error;
    }
  },

  /**
   * Check if biometric is enabled
   */
  async isBiometricEnabled(): Promise<boolean> {
    try {
      return await storageService.getBiometricEnabled();
    } catch (error) {
      console.error('Error checking biometric:', error);
      return false;
    }
  },

  /**
   * Reset lock timeout
   */
  async resetLockTimeout(): Promise<void> {
    try {
      await storageService.remove('@purelock:lock_timeout');
      await storageService.setLockAttempts(0);
    } catch (error) {
      console.error('Error resetting lock timeout:', error);
      throw error;
    }
  },

  /**
   * Get remaining lock time in seconds
   */
  async getRemainingLockTime(): Promise<number> {
    try {
      const lockTimeout = await storageService.getLockTimeout();
      if (lockTimeout === null || lockTimeout <= Date.now()) {
        return 0;
      }
      return Math.ceil((lockTimeout - Date.now()) / 1000);
    } catch (error) {
      console.error('Error getting remaining lock time:', error);
      return 0;
    }
  },

  /**
   * Generate a random accountability code
   */
  generateAccountabilityCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  },

  /**
   * Validate accountability code format
   */
  validateAccountabilityCode(code: string): boolean {
    return /^[A-Z0-9]{6}$/.test(code);
  },
};
