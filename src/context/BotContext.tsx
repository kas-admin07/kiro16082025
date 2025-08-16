import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Bot, BotCreateRequest, BotUpdateRequest } from '../types/Bot';

// Типы для состояния ботов
interface BotState {
  bots: Bot[];
  currentBot: Bot | null;
  loading: boolean;
  error: string | null;
  statistics: {
    totalBots: number;
    activeBots: number;
    totalMessages: number;
  };
}

// Типы действий
type BotAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_BOTS'; payload: Bot[] }
  | { type: 'SET_CURRENT_BOT'; payload: Bot | null }
  | { type: 'UPDATE_BOT'; payload: Bot }
  | { type: 'DELETE_BOT'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'UPDATE_STATISTICS'; payload: Partial<BotState['statistics']> }
  | { type: 'ADD_BOT'; payload: Bot }
  | { type: 'RESET_STATE' };

// Начальное состояние
const initialState: BotState = {
  bots: [],
  currentBot: null,
  loading: false,
  error: null,
  statistics: {
    totalBots: 0,
    activeBots: 0,
    totalMessages: 0
  }
};

/**
 * Reducer для управления состоянием ботов
 */
function botReducer(state: BotState, action: BotAction): BotState {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
        error: action.payload ? null : state.error
      };

    case 'SET_BOTS':
      return {
        ...state,
        bots: action.payload,
        loading: false,
        error: null,
        statistics: {
          ...state.statistics,
          totalBots: action.payload.length,
          activeBots: action.payload.filter(bot => bot.status === 'active').length
        }
      };

    case 'SET_CURRENT_BOT':
      return {
        ...state,
        currentBot: action.payload,
        loading: false,
        error: null
      };

    case 'UPDATE_BOT':
      const updatedBots = state.bots.map(bot => 
        bot.id === action.payload.id ? action.payload : bot
      );
      return {
        ...state,
        bots: updatedBots,
        currentBot: state.currentBot?.id === action.payload.id ? action.payload : state.currentBot,
        loading: false,
        error: null
      };

    case 'ADD_BOT':
      return {
        ...state,
        bots: [...state.bots, action.payload],
        loading: false,
        error: null,
        statistics: {
          ...state.statistics,
          totalBots: state.statistics.totalBots + 1,
          activeBots: action.payload.status === 'active' 
            ? state.statistics.activeBots + 1 
            : state.statistics.activeBots
        }
      };

    case 'DELETE_BOT':
      const filteredBots = state.bots.filter(bot => bot.id !== action.payload);
      const deletedBot = state.bots.find(bot => bot.id === action.payload);
      return {
        ...state,
        bots: filteredBots,
        currentBot: state.currentBot?.id === action.payload ? null : state.currentBot,
        loading: false,
        error: null,
        statistics: {
          ...state.statistics,
          totalBots: state.statistics.totalBots - 1,
          activeBots: deletedBot?.status === 'active' 
            ? state.statistics.activeBots - 1 
            : state.statistics.activeBots
        }
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };

    case 'UPDATE_STATISTICS':
      return {
        ...state,
        statistics: {
          ...state.statistics,
          ...action.payload
        }
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

// Типы для контекста
interface BotContextType {
  state: BotState;
  dispatch: React.Dispatch<BotAction>;
  // Вспомогательные методы
  setBots: (bots: Bot[]) => void;
  setCurrentBot: (bot: Bot | null) => void;
  updateBot: (bot: Bot) => void;
  addBot: (bot: Bot) => void;
  deleteBot: (botId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateStatistics: (stats: Partial<BotState['statistics']>) => void;
  resetState: () => void;
}

// Создание контекста
const BotContext = createContext<BotContextType | undefined>(undefined);

/**
 * Провайдер контекста для управления состоянием ботов
 */
export function BotProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(botReducer, initialState);

  // Вспомогательные методы для упрощения использования
  const setBots = (bots: Bot[]) => {
    dispatch({ type: 'SET_BOTS', payload: bots });
  };

  const setCurrentBot = (bot: Bot | null) => {
    dispatch({ type: 'SET_CURRENT_BOT', payload: bot });
  };

  const updateBot = (bot: Bot) => {
    dispatch({ type: 'UPDATE_BOT', payload: bot });
  };

  const addBot = (bot: Bot) => {
    dispatch({ type: 'ADD_BOT', payload: bot });
  };

  const deleteBot = (botId: string) => {
    dispatch({ type: 'DELETE_BOT', payload: botId });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const updateStatistics = (stats: Partial<BotState['statistics']>) => {
    dispatch({ type: 'UPDATE_STATISTICS', payload: stats });
  };

  const resetState = () => {
    dispatch({ type: 'RESET_STATE' });
  };

  const value: BotContextType = {
    state,
    dispatch,
    setBots,
    setCurrentBot,
    updateBot,
    addBot,
    deleteBot,
    setLoading,
    setError,
    updateStatistics,
    resetState
  };

  return (
    <BotContext.Provider value={value}>
      {children}
    </BotContext.Provider>
  );
}

/**
 * Хук для использования контекста ботов
 */
export function useBotContext(): BotContextType {
  const context = useContext(BotContext);
  if (context === undefined) {
    throw new Error('useBotContext должен использоваться внутри BotProvider');
  }
  return context;
}

/**
 * Селекторы для удобного доступа к данным
 */
export const useBotSelectors = () => {
  const { state } = useBotContext();
  
  return {
    // Основные данные
    bots: state.bots,
    currentBot: state.currentBot,
    loading: state.loading,
    error: state.error,
    statistics: state.statistics,
    
    // Вычисляемые значения
    activeBots: state.bots.filter(bot => bot.status === 'active'),
    draftBots: state.bots.filter(bot => bot.status === 'draft'),
    pausedBots: state.bots.filter(bot => bot.status === 'paused'),
    archivedBots: state.bots.filter(bot => bot.status === 'archived'),
    
    // Поиск ботов
    getBotById: (id: string) => state.bots.find(bot => bot.id === id),
    getBotsByType: (type: string) => state.bots.filter(bot => bot.messengerType === type),
    
    // Проверки состояния
    hasError: !!state.error,
    isEmpty: state.bots.length === 0,
    hasCurrentBot: !!state.currentBot
  };
};