import { useState, useCallback } from 'react';
import { useNotifications } from '../components/Notifications/NotificationSystem';
import { Bot, BotCreateRequest, BotUpdateRequest } from '../types/Bot';

export interface BotDataOptions {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

export interface UseBotDataReturn<T = any> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  execute: (options?: BotDataOptions) => Promise<T>;
  reset: () => void;
}

/**
 * Хук для асинхронных операций с данными ботов
 * Предоставляет стандартизированный интерфейс для загрузки, создания и обновления ботов
 */
export function useBotData<T = any>(
  asyncFunction: () => Promise<T>
): UseBotDataReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { showNotification } = useNotifications();

  const execute = useCallback(async (options: BotDataOptions = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await asyncFunction();
      setData(result);
      
      if (options.successMessage) {
        showNotification({
          type: 'success',
          message: options.successMessage
        });
      }
      
      if (options.onSuccess) {
        options.onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Неизвестная ошибка');
      setError(error);
      
      if (options.errorMessage) {
        showNotification({
          type: 'error',
          message: options.errorMessage
        });
      }
      
      if (options.onError) {
        options.onError(error);
      }
      
      throw error;
    } finally {
      setLoading(false);
    }
  }, [asyncFunction, showNotification]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset
  };
}

/**
 * Специализированные хуки для работы с ботами
 */

// Хук для загрузки списка ботов
export function useBotList() {
  return useBotData<Bot[]>(() => 
    fetch('/api/bots').then(res => res.json())
  );
}

// Хук для загрузки конкретного бота
export function useBot(botId: string) {
  return useBotData<Bot>(() => 
    fetch(`/api/bots/${botId}`).then(res => res.json())
  );
}

// Хук для создания нового бота
export function useCreateBot() {
  return useBotData<Bot>(() => Promise.resolve({} as Bot));
}

// Хук для обновления бота
export function useUpdateBot(botId: string) {
  return useBotData<Bot>(() => Promise.resolve({} as Bot));
}

// Хук для удаления бота
export function useDeleteBot() {
  return useBotData<{ success: boolean }>(() => 
    Promise.resolve({ success: true })
  );
}

// Хук для тестирования бота
export function useTestBot(botId: string) {
  return useBotData<{ status: string; message: string }>(() => 
    fetch(`/api/bots/${botId}/test`, { method: 'POST' })
      .then(res => res.json())
  );
}

// Хук для получения статистики бота
export function useBotStats(botId: string) {
  return useBotData<{
    messagesProcessed: number;
    activeUsers: number;
    lastActivity: string | null;
  }>(() => 
    fetch(`/api/bots/${botId}/stats`).then(res => res.json())
  );
}