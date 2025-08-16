import { useState, useCallback } from 'react';
import { useNotifications } from '../components/Notifications/NotificationSystem';

export interface NotificationsOptions {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: (result: any) => void;
  onError?: (error: Error) => void;
}

export const useNotifications = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);
  const { showSuccess, showError } = useNotifications();

  const execute = useCallback(async <T>(
    operation: () => Promise<T>,
    options: NotificationsOptions = {}
  ): Promise<T | null> => {
    const {
      successMessage = 'Операция выполнена успешно',
      errorMessage = 'Произошла ошибка',
      onSuccess,
      onError
    } = options;

    setIsLoading(true);
    setError(null);

    try {
      const result = await operation();
      setData(result);
      showSuccess(successMessage);
      onSuccess?.(result);
      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);
      showError(errorMessage);
      onError?.(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [showSuccess, showError]);

  return { isLoading, error, data, execute };
};
