/**
 * Утилита для миграции данных ботов к новой схеме с токенами
 */

import TokenEncryption, { EncryptedToken } from './TokenEncryption';

interface LegacyBotData {
  id: string;
  name: string;
  description?: string;
  token?: string;
  messengerType?: string;
  configuration?: any;
  [key: string]: any;
}

interface ModernBotData {
  id: string;
  name: string;
  description?: string;
  configuration: {
    tokens?: {
      [platform: string]: {
        encrypted: EncryptedToken;
        platform: string;
        isValid?: boolean;
        lastValidated?: string;
        botInfo?: {
          id: number;
          username?: string;
          firstName?: string;
        };
      };
    };
    nodes?: any[];
    connections?: any[];
    variables?: any;
    settings?: any;
  };
  [key: string]: any;
}

class BotDataMigration {
  private static readonly CURRENT_SCHEMA_VERSION = 2;
  private static readonly SUPPORTED_PLATFORMS = ['telegram', 'max'];

  /**
   * Проверяет, нужна ли миграция данных бота
   */
  static needsMigration(botData: any): boolean {
    // Проверяем версию схемы
    const schemaVersion = botData._meta?.schemaVersion || 1;
    if (schemaVersion < this.CURRENT_SCHEMA_VERSION) {
      return true;
    }

    // Проверяем наличие старого формата токенов
    if (botData.token && typeof botData.token === 'string') {
      return true;
    }

    // Проверяем структуру configuration.tokens
    if (!botData.configuration?.tokens) {
      return true;
    }

    return false;
  }

  /**
   * Мигрирует данные бота к новой схеме
   */
  static async migrateBotData(legacyData: LegacyBotData): Promise<ModernBotData> {
    console.log(`Миграция бота: ${legacyData.name} (ID: ${legacyData.id})`);

    const modernData: ModernBotData = {
      ...legacyData,
      configuration: {
        ...legacyData.configuration,
        tokens: {},
        nodes: legacyData.configuration?.nodes || [],
        connections: legacyData.configuration?.connections || [],
        variables: legacyData.configuration?.variables || {},
        settings: legacyData.configuration?.settings || {}
      }
    };

    // Мигрируем токен если он есть
    if (legacyData.token && typeof legacyData.token === 'string') {
      const platform = this.detectPlatform(legacyData);
      
      try {
        const encryptedToken = await TokenEncryption.encryptToken(legacyData.token);
        
        modernData.configuration.tokens![platform] = {
          encrypted: encryptedToken,
          platform: platform,
          isValid: undefined, // Будет проверено при следующей валидации
          lastValidated: undefined
        };

        console.log(`Токен для платформы ${platform} зашифрован и сохранен`);
      } catch (error) {
        console.error('Ошибка шифрования токена при миграции:', error);
        // В случае ошибки шифрования, сохраняем предупреждение
        modernData.configuration.tokens![platform] = {
          encrypted: { encrypted: '', iv: '', salt: '' },
          platform: platform,
          isValid: false,
          lastValidated: new Date().toISOString()
        };
      }

      // Удаляем старый токен
      delete modernData.token;
    }

    // Обновляем метаданные
    modernData._meta = {
      ...modernData._meta,
      schemaVersion: this.CURRENT_SCHEMA_VERSION,
      migratedAt: new Date().toISOString(),
      migrationFrom: legacyData._meta?.schemaVersion || 1
    };

    return modernData;
  }

  /**
   * Определяет платформу по данным бота
   */
  private static detectPlatform(botData: LegacyBotData): string {
    // Проверяем явно указанную платформу
    if (botData.messengerType && this.SUPPORTED_PLATFORMS.includes(botData.messengerType)) {
      return botData.messengerType;
    }

    // Определяем по формату токена
    if (botData.token) {
      if (this.isTelegramToken(botData.token)) {
        return 'telegram';
      }
      if (this.isMaxToken(botData.token)) {
        return 'max';
      }
    }

    // По умолчанию Telegram
    return 'telegram';
  }

  /**
   * Проверяет, является ли токен токеном Telegram
   */
  private static isTelegramToken(token: string): boolean {
    // Формат Telegram: числовой_id:строка_из_букв_цифр_дефисов_подчеркиваний
    const telegramPattern = /^\d+:[A-Za-z0-9_-]+$/;
    return telegramPattern.test(token);
  }

  /**
   * Проверяет, является ли токен токеном Messenger Max
   */
  private static isMaxToken(token: string): boolean {
    // Формат Max: обычно длинная строка без двоеточия
    return token.length > 20 && !token.includes(':');
  }

  /**
   * Получает расшифрованный токен для платформы
   */
  static async getDecryptedToken(botData: ModernBotData, platform: string): Promise<string | null> {
    const tokenData = botData.configuration?.tokens?.[platform];
    if (!tokenData || !tokenData.encrypted) {
      return null;
    }

    try {
      return await TokenEncryption.decryptToken(tokenData.encrypted);
    } catch (error) {
      console.error(`Ошибка дешифрования токена для платформы ${platform}:`, error);
      return null;
    }
  }

  /**
   * Сохраняет зашифрованный токен для платформы
   */
  static async saveEncryptedToken(
    botData: ModernBotData, 
    platform: string, 
    token: string,
    validationResult?: {
      isValid: boolean;
      botInfo?: any;
      error?: string;
    }
  ): Promise<ModernBotData> {
    if (!botData.configuration) {
      botData.configuration = { tokens: {} };
    }
    if (!botData.configuration.tokens) {
      botData.configuration.tokens = {};
    }

    try {
      const encryptedToken = await TokenEncryption.encryptToken(token);
      
      botData.configuration.tokens[platform] = {
        encrypted: encryptedToken,
        platform: platform,
        isValid: validationResult?.isValid,
        lastValidated: new Date().toISOString(),
        botInfo: validationResult?.botInfo
      };

      // Обновляем метаданные
      botData._meta = {
        ...botData._meta,
        updatedAt: new Date().toISOString()
      };

      return botData;
    } catch (error) {
      console.error('Ошибка сохранения зашифрованного токена:', error);
      throw error;
    }
  }

  /**
   * Удаляет токен для платформы
   */
  static removeToken(botData: ModernBotData, platform: string): ModernBotData {
    if (botData.configuration?.tokens?.[platform]) {
      delete botData.configuration.tokens[platform];
      
      // Обновляем метаданные
      botData._meta = {
        ...botData._meta,
        updatedAt: new Date().toISOString()
      };
    }

    return botData;
  }

  /**
   * Получает список платформ с токенами
   */
  static getConfiguredPlatforms(botData: ModernBotData): string[] {
    if (!botData.configuration?.tokens) {
      return [];
    }

    return Object.keys(botData.configuration.tokens);
  }

  /**
   * Проверяет валидность структуры данных бота
   */
  static validateBotData(botData: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Проверяем обязательные поля
    if (!botData.id) {
      errors.push('Отсутствует ID бота');
    }
    if (!botData.name) {
      errors.push('Отсутствует название бота');
    }

    // Проверяем структуру configuration
    if (botData.configuration) {
      if (botData.configuration.tokens) {
        for (const [platform, tokenData] of Object.entries(botData.configuration.tokens)) {
          if (!this.SUPPORTED_PLATFORMS.includes(platform)) {
            errors.push(`Неподдерживаемая платформа: ${platform}`);
          }
          
          const data = tokenData as any;
          if (!data.encrypted || !TokenEncryption.isEncrypted(data.encrypted)) {
            errors.push(`Некорректные данные токена для платформы ${platform}`);
          }
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Создает резервную копию данных перед миграцией
   */
  static createBackup(botData: any): string {
    const backup = {
      data: botData,
      timestamp: new Date().toISOString(),
      version: botData._meta?.schemaVersion || 1
    };

    const backupKey = `bot_backup_${botData.id}_${Date.now()}`;
    localStorage.setItem(backupKey, JSON.stringify(backup));
    
    console.log(`Создана резервная копия: ${backupKey}`);
    return backupKey;
  }

  /**
   * Восстанавливает данные из резервной копии
   */
  static restoreFromBackup(backupKey: string): any | null {
    try {
      const backupData = localStorage.getItem(backupKey);
      if (!backupData) {
        return null;
      }

      const backup = JSON.parse(backupData);
      console.log(`Восстановление из резервной копии: ${backupKey}`);
      
      return backup.data;
    } catch (error) {
      console.error('Ошибка восстановления из резервной копии:', error);
      return null;
    }
  }
}

export default BotDataMigration;
export type { LegacyBotData, ModernBotData };