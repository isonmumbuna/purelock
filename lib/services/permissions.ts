import * as FileSystem from 'expo-file-system/legacy';
import { Platform, PermissionsAndroid } from 'react-native';

export interface PermissionStatus {
  storage: boolean;
  internet: boolean;
  notifications: boolean;
}

class PermissionsService {
  /**
   * Request storage permissions on Android
   */
  async requestStoragePermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ]);

      const allGranted =
        granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED &&
        granted['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED;

      return allGranted;
    } catch (error) {
      console.error('Error requesting storage permissions:', error);
      return false;
    }
  }



  /**
   * Check if storage is accessible
   */
  async checkStorageAccess(): Promise<boolean> {
    try {
      const testPath = `${FileSystem.documentDirectory}.purelock_test`;
      await FileSystem.writeAsStringAsync(testPath, 'test');
      await FileSystem.deleteAsync(testPath);
      return true;
    } catch (error) {
      console.error('Storage access check failed:', error);
      return false;
    }
  }

  /**
   * Get current permission status
   */
  async getPermissionStatus(): Promise<PermissionStatus> {
    const storage = await this.checkStorageAccess();
    const internet = true; // Always available
    const notifications = true; // Assumed granted

    return {
      storage,
      internet,
      notifications,
    };
  }

  /**
   * Request all necessary permissions
   */
  async requestAllPermissions(): Promise<PermissionStatus> {
    await this.requestStoragePermissions();

    return this.getPermissionStatus();
  }
}

export const permissionsService = new PermissionsService();
