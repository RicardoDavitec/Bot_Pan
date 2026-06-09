import React, { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';

export interface AlertData {
  eventId: string;
  ownerName: string;
  ownerPhone?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
}

interface AlertContextType {
  alert: AlertData | null;
  showAlert: (data: AlertData) => void;
  closeAlert: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alert, setAlert] = useState<AlertData | null>(null);

  const showAlert = useCallback((data: AlertData) => {
    setAlert(data);
  }, []);

  const closeAlert = useCallback(() => {
    setAlert(null);
  }, []);

  const value = useMemo(
    () => ({ alert, showAlert, closeAlert }),
    [alert, showAlert, closeAlert],
  );

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
}
