import React, { createContext, useState, useContext, ReactNode } from 'react';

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

  const showAlert = (data: AlertData) => {
    setAlert(data);
  };

  const closeAlert = () => {
    setAlert(null);
  };

  return (
    <AlertContext.Provider value={{ alert, showAlert, closeAlert }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
}
