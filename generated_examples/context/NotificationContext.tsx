import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Типы для Notification
interface Notification {
  notifications: any;
  unreadCount: any;
  loading: any;
}

interface NotificationState {
  items: Notification[];
  current: Notification | null;
  loading: boolean;
  error: string | null;
}

type NotificationAction =
  | { type: 'ADD_NOTIFICATION'; payload: any }
  | { type: 'REMOVE_NOTIFICATION'; payload: any }
  | { type: 'MARK_AS_READ'; payload: any }
  | { type: 'CLEAR_ALL'; payload: any };

const initialNotificationState: NotificationState = {
  items: [],
  current: null,
  loading: false,
  error: null,
};

const NotificationContext = createContext<{
  state: NotificationState;
  dispatch: React.Dispatch<NotificationAction>;
} | undefined>(undefined);

function NotificationReducer(state: NotificationState, action: NotificationAction): NotificationState {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      return { ...state, ...action.payload };
    case 'REMOVE_NOTIFICATION':
      return { ...state, ...action.payload };
    case 'MARK_AS_READ':
      return { ...state, ...action.payload };
    case 'CLEAR_ALL':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(NotificationReducer, initialNotificationState);

  return (
    <NotificationContext.Provider value={{ state, dispatch }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
