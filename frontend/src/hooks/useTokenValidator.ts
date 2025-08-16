import { useState, useCallback, useRef, useEffect } from 'react';
import { TokenValidator, ValidationResult, PlatformConfig } from '../utils/TokenValidator';

export interface TokenValidationState {
  isValidating: boolean;
  result: ValidationResult | null;
  error: string | null;
  lastValidated: Date | null;
}

export interface UseTokenValidatorOptions {
  debounceMs?: number;
  autoValidate?: boolean;
  platform: string;
}

export interface UseTokenValidatorReturn {
  validationState: TokenValidationState;
  validateToken: (token: string) => Promise<void>;
  clearValidation: () => void;
  platformConfig: PlatformConfig | null;
  supportedPlatforms: PlatformConfig[];
  maskToken: (token: string) => string;
  isTokenMasked: (token: string) => boolean;
}

/**
 * React hook для валидации токенов мессенджеров
 */
export function useTokenValidator(options: UseTokenValidatorOptions): UseTokenValidatorReturn {
  const { debounceMs = 1000, autoValidate = true, platform } = options;

  const [validationState, setValidationState] = useState<TokenValidationState>({
    isValidating: false,
    result: null,
    error: null,
    lastValidated: null
  });

  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentTokenRef = useRef<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Очищает состояние валидации
   */
  const clearValidation = useCallback(() => {
    setValidationState({
      isValidating: false,
      result: null,
      error: null,
      lastValidated: null
    });

    // Отменяем текущий запрос
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Очищаем debounce таймер
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }
  }, []);

  /**
   * Выполняет валидацию токена
   */
  const performValidation = useCallback(async (token: string) => {
    // Отменяем предыдущий запрос
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Создаем новый AbortController
    abortControllerRef.current = new AbortController();

    try {
      setValidationState(prev => ({
        ...prev,
        isValidating: true,
        error: null
      }));

      // Проверяем, не отменен ли запрос
      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      const result = await TokenValidator.validateTokenAsync(platform, token);

      // Проверяем, не отменен ли запрос после получения результата
      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      setValidationState({
        isValidating: false,
        result,
        error: result.valid ? null : result.error || 'Неизвестная ошибка',
        lastValidated: new Date()
      });

    } catch (error) {
      // Игнорируем ошибки отмененных запросов
      if (abortControllerRef.current?.signal.aborted) {
        return;
      }

      const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка валидации';
      
      setValidationState({
        isValidating: false,
        result: null,
        error: errorMessage,
        lastValidated: new Date()
      });
    } finally {
      abortControllerRef.current = null;
    }
  }, [platform]);

  /**
   * Валидирует токен с debounce
   */
  const validateToken = useCallback(async (token: string) => {
    currentTokenRef.current = token;

    // Очищаем предыдущий таймер
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Если токен пустой, очищаем валидацию
    if (!token.trim()) {
      clearValidation();
      return;
    }

    // Проверяем формат токена синхронно
    const formatCheck = TokenValidator.validateTokenFormat(platform, token);
    if (!formatCheck.valid) {
      setValidationState({
        isValidating: false,
        result: { valid: false, error: formatCheck.error },
        error: formatCheck.error || 'Неверный формат токена',
        lastValidated: new Date()
      });
      return;
    }

    // Если автовалидация отключена, не выполняем API запрос
    if (!autoValidate) {
      setValidationState(prev => ({
        ...prev,
        result: { valid: true },
        error: null
      }));
      return;
    }

    // Устанавливаем debounce таймер для API валидации
    debounceTimeoutRef.current = setTimeout(() => {
      // Проверяем, что токен не изменился за время debounce
      if (currentTokenRef.current === token) {
        performValidation(token);
      }
    }, debounceMs);
  }, [platform, autoValidate, debounceMs, performValidation, clearValidation]);

  /**
   * Получает конфигурацию текущей платформы
   */
  const platformConfig = TokenValidator.getPlatformConfig(platform);

  /**
   * Получает список поддерживаемых платформ
   */
  const supportedPlatforms = TokenValidator.getSupportedPlatforms();

  /**
   * Маскирует токен для отображения
   */
  const maskToken = useCallback((token: string) => {
    return TokenValidator.maskToken(token);
  }, []);

  /**
   * Проверяет, является ли токен замаскированным
   */
  const isTokenMasked = useCallback((token: string) => {
    return TokenValidator.isMaskedToken(token);
  }, []);

  // Очищаем таймеры при размонтировании компонента
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    validationState,
    validateToken,
    clearValidation,
    platformConfig,
    supportedPlatforms,
    maskToken,
    isTokenMasked
  };
}

export default useTokenValidator;