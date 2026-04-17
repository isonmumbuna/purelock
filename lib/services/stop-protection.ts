import { storageService } from './storage';

export interface StopProtectionState {
  isStopped: boolean;
  stoppedAt: number | null;
  restartAt: number | null;
  reason: string;
}

class StopProtectionService {
  private readonly STOP_PROTECTION_KEY = 'stop_protection_state';
  private readonly STOP_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Get current stop protection state
   */
  async getStopProtectionState(): Promise<StopProtectionState> {
    try {
      const state = await storageService.get<string>(this.STOP_PROTECTION_KEY);
      if (!state) {
        return {
          isStopped: false,
          stoppedAt: null,
          restartAt: null,
          reason: '',
        };
      }

      const parsed = JSON.parse(state);

      // Check if 24 hours have passed
      if (parsed.isStopped && parsed.restartAt && Date.now() >= parsed.restartAt) {
        // Auto-restart protection
        await this.restartProtection();
        return {
          isStopped: false,
          stoppedAt: null,
          restartAt: null,
          reason: '',
        };
      }

      return parsed;
    } catch (error) {
      console.error('Error getting stop protection state:', error);
      return {
        isStopped: false,
        stoppedAt: null,
        restartAt: null,
        reason: '',
      };
    }
  }

  /**
   * Stop protection for 24 hours
   */
  async stopProtection(reason: string = 'User requested'): Promise<void> {
    try {
      const now = Date.now();
      const restartAt = now + this.STOP_DURATION_MS;

      const state: StopProtectionState = {
        isStopped: true,
        stoppedAt: now,
        restartAt,
        reason,
      };

      await storageService.set(this.STOP_PROTECTION_KEY, state);
      console.log('Protection stopped until:', new Date(restartAt).toISOString());
    } catch (error) {
      console.error('Error stopping protection:', error);
      throw error;
    }
  }

  /**
   * Restart protection immediately
   */
  async restartProtection(): Promise<void> {
    try {
      const state: StopProtectionState = {
        isStopped: false,
        stoppedAt: null,
        restartAt: null,
        reason: '',
      };

      await storageService.set(this.STOP_PROTECTION_KEY, state);
      console.log('Protection restarted');
    } catch (error) {
      console.error('Error restarting protection:', error);
      throw error;
    }
  }

  /**
   * Get remaining time until protection restarts
   */
  async getRemainingStopTime(): Promise<number> {
    try {
      const state = await this.getStopProtectionState();

      if (!state.isStopped || !state.restartAt) {
        return 0;
      }

      const remaining = state.restartAt - Date.now();
      return Math.max(0, remaining);
    } catch (error) {
      console.error('Error getting remaining stop time:', error);
      return 0;
    }
  }

  /**
   * Format remaining time as human-readable string
   */
  formatRemainingTime(ms: number): string {
    if (ms <= 0) return 'Protection will restart soon';

    const hours = Math.floor(ms / (60 * 60 * 1000));
    const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));

    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  }

  /**
   * Get formatted restart time
   */
  async getFormattedRestartTime(): Promise<string> {
    try {
      const state = await this.getStopProtectionState();

      if (!state.restartAt) {
        return 'Protection is active';
      }

      const restartDate = new Date(state.restartAt);
      const now = new Date();

      // Format as relative time
      const remaining = this.formatRemainingTime(state.restartAt - Date.now());
      return remaining;
    } catch (error) {
      console.error('Error formatting restart time:', error);
      return 'Unable to determine';
    }
  }

  /**
   * Check if protection is currently stopped
   */
  async isProtectionStopped(): Promise<boolean> {
    try {
      const state = await this.getStopProtectionState();
      return state.isStopped;
    } catch (error) {
      console.error('Error checking protection status:', error);
      return false;
    }
  }
}

export const stopProtectionService = new StopProtectionService();
