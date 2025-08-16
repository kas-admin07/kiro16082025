/**
 * Утилита для валидации токенов мессенджеров
 * Интегрируется с существующими MessengerAdapterFactory.supportedMessengers
 */

export interface PlatformConfig {
  type: 'telegram' | 'max';
  name: string;
  tokenFormat: RegExp;
  placeholder: string;
  helpText: string;
  apiEndpoint: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  botInfo?: {
    id: number;
    username?: string;
    firstName?: string;
    lastName?: string;
    canJoinGroups?: boolean;
    canReadAllGroupMessages?: boolean;
    supportsInlineQueries?: boolean;
  };
}

export interface ValidationCache {
  [token: string]: {
    result: ValidationResult;
    timestamp: number;
    platform: string;
  };
}

/**
 * Основной класс для валидации токенов
 */
export class TokenValidator {
  private static cache: ValidationCache = {};
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5 минут

  /**
   * Конфигурации поддерживаемых платформ
   */
  static readonly platforms: Record<string, PlatformConfig> = {
    telegram: {
      type: 'telegram',
      name: 'Telegram',
      tokenFormat: /^\d+:[A-Za-z0-9_-]{30,}$/,
      placeholder: '123456789:ABCdefGHIjklMNOpqrsTUVwxyz',
      helpText: 'Токен должен иметь формат: БОТID:ТОКЕН (например: 123456789:ABCdefGHIjklMNOpqrsTUVwxyz)',
      apiEndpoint: 'https://api.telegram.org/bot'
    },
    max: {
      type: 'max',
      name: 'Messenger Max',
      tokenFormat: /^\d+:[A-Za-z0-9_-]{30,}$/,
      placeholder: '987654321:XYZabcDEFghiJKLmnoPQRstuvw',
      helpText: 'Токен должен иметь формат: БОТID:ТОКЕН (например: 987654321:XYZabcDEFghiJKLmnoPQRstuvw)',
      apiEndpoint: 'https://bot-api.max.ru/bot'
    }
  };

  /**
   * Получает список поддерживаемых платформ
   */
  static getSupportedPlatforms(): PlatformConfig[] {
    return Object.values(this.platforms);
  }

  /**
   * Получает конфигурацию платформы
   */
  static getPlatformConfig(platform: string): PlatformConfig | null {
    return this.platforms[platform.toLowerCase()] || null;
  }

  /**
   * Проверяет формат токена
   */
  static validateTokenFormat(platform: string, token: string): { valid: boolean; error?: string } {
    if (!token || token.trim() === '') {
      return {
        valid: false,
        error: 'Токен не может быть пустым'
      };
    }

    const config = this.getPlatformConfig(platform);
    if (!config) {
      return {
        valid: false,
        error: `Неподдерживаемая платформа: ${platform}`
      };
    }

    const isValid = config.tokenFormat.test(token.trim());
    
    return {
      valid: isValid,
      error: isValid ? undefined : `Неверный формат токена для ${config.name}. ${config.helpText}`
    };
  }

  /**
   * Асинхронная валидация токена через API платформы
   */
  static async validateTokenAsync(platform: string, token: string): Promise<ValidationResult> {
    // Проверяем формат токена
    const formatCheck = this.validateTokenFormat(platform, token);
    if (!formatCheck.valid) {
      return {
        valid: false,
        error: formatCheck.error
      };
    }

    const trimmedToken = token.trim();
    const cacheKey = `${platform}:${trimmedToken}`;

    // Проверяем кэш
    const cached = this.getCachedResult(cacheKey);
    if (cached) {
      return cached.result;
    }

    try {
      const result = await this.performApiValidation(platform, trimmedToken);
      
      // Кэшируем результат
      this.setCachedResult(cacheKey, result, platform);
      
      return result;
    } catch (error) {
      const errorResult: ValidationResult = {
        valid: false,
        error: error instanceof Error ? error.message : 'Неизвестная ошибка при валидации токена'
      };

      // Кэшируем ошибку на короткое время (30 секунд)
      this.setCachedResult(cacheKey, errorResult, platform);
      
      return errorResult;
    }
  }

  /**
   * Выполняет API валидацию токена
   */
  private static async performApiValidation(platform: string, token: string): Promise<ValidationResult> {
    const config = this.getPlatformConfig(platform);
    if (!config) {
      throw new Error(`Неподдерживаемая платформа: ${platform}`);
    }

    const apiUrl = `${config.apiEndpoint}${token}/getMe`;

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description || 'API вернул ошибку');
      }

      const botInfo = data.result;

      return {
        valid: true,
        botInfo: {
          id: botInfo.id,
          username: botInfo.username,
          firstName: botInfo.first_name,
          lastName: botInfo.last_name,
          canJoinGroups: botInfo.can_join_groups,
          canReadAllGroupMessages: botInfo.can_read_all_group_messages,
          supportsInlineQueries: botInfo.supports_inline_queries
        }
      };
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Ошибка сети. Проверьте подключение к интернету');
      }
      
      throw new Error(`Ошибка валидации токена: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
    }
  }

  /**
   * Получает результат из кэша
   */
  private static getCachedResult(cacheKey: string): ValidationCache[string] | null {
    const cached = this.cache[cacheKey];
    
    if (!cached) {
      return null;
    }

    const now = Date.now();
    if (now - cached.timestamp > this.CACHE_DURATION) {
      delete this.cache[cacheKey];
      return null;
    }

    return cached;
  }

  /**
   * Сохраняет результат в кэш
   */
  private static setCachedResult(
    cacheKey: string, 
    result: ValidationResult, 
    platform: string,
    // duration: number = this.CACHE_DURATION // Не используется
  ): void {
    this.cache[cacheKey] = {
      result,
      timestamp: Date.now(),
      platform
    };

    // Очищаем старые записи из кэша
    this.cleanupCache();
  }

  /**
   * Очищает устаревшие записи из кэша
   */
  private static cleanupCache(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    for (const [key, cached] of Object.entries(this.cache)) {
      if (now - cached.timestamp > this.CACHE_DURATION) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => delete this.cache[key]);
  }

  /**
   * Очищает весь кэш
   */
  static clearCache(): void {
    this.cache = {};
  }

  /**
   * Получает статистику кэша
   */
  static getCacheStats(): { totalEntries: number; validEntries: number; errorEntries: number } {
    const entries = Object.values(this.cache);
    
    return {
      totalEntries: entries.length,
      validEntries: entries.filter(entry => entry.result.valid).length,
      errorEntries: entries.filter(entry => !entry.result.valid).length
    };
  }

  /**
   * Маскирует токен для отображения в UI
   */
  static maskToken(token: string): string {
    if (!token || token.length < 10) {
      return token;
    }

    const parts = token.split(':');
    if (parts.length !== 2) {
      return token;
    }

    const [botId, tokenPart] = parts;
    const maskedTokenPart = tokenPart.substring(0, 4) + '*'.repeat(tokenPart.length - 8) + tokenPart.substring(tokenPart.length - 4);
    
    return `${botId}:${maskedTokenPart}`;
  }

  /**
   * Проверяет, является ли токен замаскированным
   */
  static isMaskedToken(token: string): boolean {
    return token.includes('*');
  }
}

export default TokenValidator;