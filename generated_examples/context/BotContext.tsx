import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Типы для Bot
interface Bot {
  bots: any;
  currentBot: any;
  loading: any;
  error: any;
  statistics: any;
}

interface BotState {
  items: Bot[];
  current: Bot | null;
  loading: boolean;
  error: string | null;
}

type BotAction =
  | { type: 'SET_LOADING'; payload: any }
  | { type: 'SET_BOTS'; payload: any }
  | { type: 'SET_CURRENT_BOT'; payload: any }
  | { type: 'UPDATE_BOT'; payload: any }
  | { type: 'DELETE_BOT'; payload: any }
  | { type: 'SET_ERROR'; payload: any };

const initialBotState: BotState = {
  items: [],
  current: null,
  loading: false,
  error: null,
};

const BotContext = createContext<{
  state: BotState;
  dispatch: React.Dispatch<BotAction>;
} | undefined>(undefined);

function BotReducer(state: BotState, action: BotAction): BotState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, ...action.payload };
    case 'SET_BOTS':
      return { ...state, ...action.payload };
    case 'SET_CURRENT_BOT':
      return { ...state, ...action.payload };
    case 'UPDATE_BOT':
      return { ...state, ...action.payload };
    case 'DELETE_BOT':
      return { ...state, ...action.payload };
    case 'SET_ERROR':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export const BotProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(BotReducer, initialBotState);

  return (
    <BotContext.Provider value={{ state, dispatch }}>
      {children}
    </BotContext.Provider>
  );
};

export const useBot = () => {
  const context = useContext(BotContext);
  if (context === undefined) {
    throw new Error('useBot must be used within a BotProvider');
  }
  return context;
};
