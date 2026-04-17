import React, { createContext, useContext, useEffect, useState } from 'react';
import { NativeModules } from 'react-native';
import { storageService } from '@/lib/services/storage';

const { DeviceAdminModule } = NativeModules;

interface DeviceAdminContextType {
  isAdminActive: boolean;
  isUninstallBlocked: boolean;
  requestDeviceAdmin: () => Promise<boolean>;
  blockUninstall: () => Promise<boolean>;
  unblockUninstall: () => Promise<boolean>;
  lockDevice: () => Promise<boolean>;
  wipeDeviceData: () => Promise<boolean>;
}

const DeviceAdminContext = createContext<DeviceAdminContextType | undefined>(undefined);

export function DeviceAdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdminActive, setIsAdminActive] = useState(false);
  const [isUninstallBlocked, setIsUninstallBlocked] = useState(false);

  // Check device admin status on app startup
  useEffect(() => {
    checkDeviceAdminStatus();
  }, []);

  const checkDeviceAdminStatus = async () => {
    try {
      if (DeviceAdminModule && DeviceAdminModule.isDeviceAdminActive) {
        const active = await DeviceAdminModule.isDeviceAdminActive();
        setIsAdminActive(active);

        if (active && DeviceAdminModule.isUninstallBlocked) {
          const blocked = await DeviceAdminModule.isUninstallBlocked();
          setIsUninstallBlocked(blocked);
        }
      }
    } catch (error) {
      console.error('Failed to check device admin status:', error);
    }
  };

  const requestDeviceAdmin = async (): Promise<boolean> => {
    try {
      if (DeviceAdminModule && DeviceAdminModule.requestDeviceAdmin) {
        await DeviceAdminModule.requestDeviceAdmin();
        // Check status after a delay to allow user to grant permissions
        setTimeout(() => checkDeviceAdminStatus(), 1000);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to request device admin:', error);
      return false;
    }
  };

  const blockUninstall = async (): Promise<boolean> => {
    try {
      if (!isAdminActive) {
        const requested = await requestDeviceAdmin();
        if (!requested) return false;
      }

      if (DeviceAdminModule && DeviceAdminModule.disableUninstall) {
        const result = await DeviceAdminModule.disableUninstall();
        if (result) {
          setIsUninstallBlocked(true);
          await storageService.set('uninstall_blocked', true);
        }
        return result;
      }
      return false;
    } catch (error) {
      console.error('Failed to block uninstall:', error);
      return false;
    }
  };

  const unblockUninstall = async (): Promise<boolean> => {
    try {
      if (!isAdminActive) return false;

      if (DeviceAdminModule && DeviceAdminModule.enableUninstall) {
        const result = await DeviceAdminModule.enableUninstall();
        if (result) {
          setIsUninstallBlocked(false);
          await storageService.set('uninstall_blocked', false);
        }
        return result;
      }
      return false;
    } catch (error) {
      console.error('Failed to unblock uninstall:', error);
      return false;
    }
  };

  const lockDevice = async (): Promise<boolean> => {
    try {
      if (!isAdminActive) return false;

      if (DeviceAdminModule && DeviceAdminModule.lockDevice) {
        return await DeviceAdminModule.lockDevice();
      }
      return false;
    } catch (error) {
      console.error('Failed to lock device:', error);
      return false;
    }
  };

  const wipeDeviceData = async (): Promise<boolean> => {
    try {
      if (!isAdminActive) return false;

      if (DeviceAdminModule && DeviceAdminModule.wipeDeviceData) {
        return await DeviceAdminModule.wipeDeviceData();
      }
      return false;
    } catch (error) {
      console.error('Failed to wipe device data:', error);
      return false;
    }
  };

  return (
    <DeviceAdminContext.Provider
      value={{
        isAdminActive,
        isUninstallBlocked,
        requestDeviceAdmin,
        blockUninstall,
        unblockUninstall,
        lockDevice,
        wipeDeviceData,
      }}
    >
      {children}
    </DeviceAdminContext.Provider>
  );
}

export function useDeviceAdmin() {
  const context = useContext(DeviceAdminContext);
  if (!context) {
    throw new Error('useDeviceAdmin must be used within DeviceAdminProvider');
  }
  return context;
}
