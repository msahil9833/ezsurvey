import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface NotificationItem {
  id: string;
  type: 'trial' | 'usage' | 'warning' | 'info';
  level: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  description?: string;
  unread: boolean;
  timestamp: string;
  actionRequired?: boolean;
}

interface NotificationContextType {
  notifications: NotificationItem[];
  addNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'unread'>) => void;
  dismissNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const addNotification = useCallback((notification: Omit<NotificationItem, 'id' | 'timestamp' | 'unread'>) => {
    const newNotification: NotificationItem = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      unread: true,
      ...notification
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 50));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter((n: NotificationItem) => n.id !== id));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map((n: NotificationItem) => 
      n.id === id ? {...n, unread: false} : n
    ));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Auto remove old notifications after 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications(prev =>
        prev.filter((n: NotificationItem) => 
          n.level === 'critical' || 
          Date.now() - new Date(n.timestamp).getTime() < 10000
        )
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      addNotification, 
      dismissNotification, 
      markAsRead, 
      clearAll 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
}
