import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Типы для User
interface User {
  users: any;
  currentUser: any;
  permissions: any;
  loading: any;
}

interface UserState {
  items: User[];
  current: User | null;
  loading: boolean;
  error: string | null;
}

type UserAction =
  | { type: 'SET_USERS'; payload: any }
  | { type: 'SET_CURRENT_USER'; payload: any }
  | { type: 'UPDATE_PERMISSIONS'; payload: any }
  | { type: 'LOGOUT'; payload: any };

const initialUserState: UserState = {
  items: [],
  current: null,
  loading: false,
  error: null,
};

const UserContext = createContext<{
  state: UserState;
  dispatch: React.Dispatch<UserAction>;
} | undefined>(undefined);

function UserReducer(state: UserState, action: UserAction): UserState {
  switch (action.type) {
    case 'SET_USERS':
      return { ...state, ...action.payload };
    case 'SET_CURRENT_USER':
      return { ...state, ...action.payload };
    case 'UPDATE_PERMISSIONS':
      return { ...state, ...action.payload };
    case 'LOGOUT':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(UserReducer, initialUserState);

  return (
    <UserContext.Provider value={{ state, dispatch }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
