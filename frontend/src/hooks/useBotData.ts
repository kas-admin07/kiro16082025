/**
 * Хук для работы с данными ботов с поддержкой новой схемы токенов
 */

import { useState, useEffect, useCallback } from 'react';
import BotDataMigration, { ModernBotData } from '../utils/BotDataMigration';
import TokenEncryption from '../utils/TokenEncryption';

interface UseBotDataOptions {
  autoMigrate?: boolean;
  validateTokens?: boolean;
}

interface BotDataState {
  bots: ModernBotData[];
  loading: boolean;
  error: string | null;
  migrationStatus: {
    needed: number;
    completed: number;
    failed: number;
  };
}

export const useBotData = (options: UseBotDataOptions = {}) => {
  const { autoMigrate = true, /* validateTokens = false */ } = options;
  
  const [state, setState] = useState<BotDataState>({
    bots: [],
    loading: true,
    error: null,
    migrationStatus: { needed: 0, completed: 0, failed: 0 }
  });

  /**
   * Загружает данные ботов из API
   */
  const loadBots = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await fetch('/api/bots');
      if (!response.ok) {
        throw new Error(`Ошибка загрузки ботов: ${response.status}`);
      }

      const rawBots = await response.json();
      console.log(`Загружено ${rawBots.length} ботов`);

      // Проверяем какие боты нуждаются в миграции
      const botsNeedingMigration = rawBots.filter((bot: any) => 
        BotDataMigration.needsMigration(bot)
      );

      setState(prev => ({
        ...prev,
        migrationStatus: {
          ...prev.migrationStatus,
          needed: botsNeedingMigration.length
        }
      }));

      let processedBots = rawBots;

      // Автоматическая миграция если включена
      if (autoMigrate && botsNeedingMigration.length > 0) {
        console.log(`Начинаем миграцию ${botsNeedingMigration.length} ботов`);
        processedBots = await migrateBots(rawBots);
      }

      setState(prev => ({
        ...prev,
        bots: processedBots,
        loading: false
      }));

    } catch (error) {
      console.error('Ошибка загрузки ботов:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Неизвестная ошибка',
        loading: false
      }));
    }
  }, [autoMigrate]);

  /**
   * Мигрирует массив ботов
   */
  const migrateBots = async (bots: any[]): Promise<ModernBotData[]> => {
    const migratedBots: ModernBotData[] = [];
    let completed = 0;
    let failed = 0;

    for (const bot of bots) {
      try {
        if (BotDataMigration.needsMigration(bot)) {
          // Создаем резервную копию
          BotDataMigration.createBackup(bot);
          
          // Мигрируем данные
          const migratedBot = await BotDataMigration.migrateBotData(bot);
          
          // Сохраняем мигрированного бота
          await saveBotData(migratedBot);
          
          migratedBots.push(migratedBot);
          completed++;
          
          console.log(`Бот ${bot.name} успешно мигрирован`);
        } else {
          migratedBots.push(bot);
        }
      } catch (error) {
        console.error(`Ошибка миграции бота ${bot.name}:`, error);
        migratedBots.push(bot); // Оставляем оригинальные данные
        failed++;
      }

      // Обновляем статус миграции
      setState(prev => ({
        ...prev,
        migrationStatus: {
          ...prev.migrationStatus,
          completed,
          failed
        }
      }));
    }

    if (completed > 0) {
      console.log(`Миграция завершена: ${completed} успешно, ${failed} с ошибками`);
    }

    return migratedBots;
  };

  /**
   * Сохраняет данные бота
   */
  const saveBotData = async (botData: ModernBotData): Promise<void> => {
    try {
      const response = await fetch(`/api/bots/${botData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(botData)
      });

      if (!response.ok) {
        throw new Error(`Ошибка сохранения бота: ${response.status}`);
      }

      // Обновляем локальное состояние
      setState(prev => ({
        ...prev,
        bots: prev.bots.map(bot => 
          bot.id === botData.id ? botData : bot
        )
      }));

    } catch (error) {
      console.error('Ошибка сохранения бота:', error);
      throw error;
    }
  };

  /**
   * Получает расшифрованный токен для бота и платформы
   */
  const getDecryptedToken = useCallback(async (
    botId: string, 
    platform: string
  ): Promise<string | null> => {
    const bot = state.bots.find(b => b.id === botId);
    if (!bot) {
      return null;
    }

    return BotDataMigration.getDecryptedToken(bot, platform);
  }, [state.bots]);

  /**
   * Сохраняет токен для бота и платформы
   */
  const saveToken = useCallback(async (
    botId: string,
    platform: string,
    token: string,
    validationResult?: {
      isValid: boolean;
      botInfo?: any;
      error?: string;
    }
  ): Promise<void> => {
    const bot = state.bots.find(b => b.id === botId);
    if (!bot) {
      throw new Error('Бот не найден');
    }

    const updatedBot = await BotDataMigration.saveEncryptedToken(
      bot,
      platform,
      token,
      validationResult
    );

    await saveBotData(updatedBot);
  }, [state.bots]);

  /**
   * Удаляет токен для бота и платформы
   */
  const removeToken = useCallback(async (
    botId: string,
    platform: string
  ): Promise<void> => {
    const bot = state.bots.find(b => b.id === botId);
    if (!bot) {
      throw new Error('Бот не найден');
    }

    const updatedBot = BotDataMigration.removeToken(bot, platform);
    await saveBotData(updatedBot);
  }, [state.bots]);

  /**
   * Получает маскированный токен для отображения
   */
  const getMaskedToken = useCallback(async (
    botId: string,
    platform: string
  ): Promise<string | null> => {
    const token = await getDecryptedToken(botId, platform);
    return token ? TokenEncryption.maskToken(token) : null;
  }, [getDecryptedToken]);

  /**
   * Получает информацию о токенах бота
   */
  const getTokenInfo = useCallback((botId: string) => {
    const bot = state.bots.find(b => b.id === botId);
    if (!bot || !bot.configuration?.tokens) {
      return {};
    }

    const tokenInfo: Record<string, any> = {};
    
    for (const [platform, data] of Object.entries(bot.configuration.tokens)) {
      tokenInfo[platform] = {
        platform: data.platform,
        isValid: data.isValid,
        lastValidated: data.lastValidated,
        botInfo: data.botInfo,
        hasToken: !!data.encrypted
      };
    }

    return tokenInfo;
  }, [state.bots]);

  /**
   * Принудительная миграция конкретного бота
   */
  const migrateSingleBot = useCallback(async (botId: string): Promise<void> => {
    const bot = state.bots.find(b => b.id === botId);
    if (!bot) {
      throw new Error('Бот не найден');
    }

    if (!BotDataMigration.needsMigration(bot)) {
      console.log(`Бот ${bot.name} не нуждается в миграции`);
      return;
    }

    try {
      // Создаем резервную копию
      BotDataMigration.createBackup(bot);
      
      // Мигрируем данные
      const migratedBot = await BotDataMigration.migrateBotData(bot);
      
      // Сохраняем мигрированного бота
      await saveBotData(migratedBot);
      
      console.log(`Бот ${bot.name} успешно мигрирован`);
    } catch (error) {
      console.error(`Ошибка миграции бота ${bot.name}:`, error);
      throw error;
    }
  }, [state.bots]);

  /**
   * Очищает ключи шифрования (при выходе из системы)
   */
  const clearEncryptionKeys = useCallback(() => {
    TokenEncryption.clearEncryptionKeys();
  }, []);

  // Загружаем данные при монтировании
  useEffect(() => {
    loadBots();
  }, [loadBots]);

  return {
    // Состояние
    bots: state.bots,
    loading: state.loading,
    error: state.error,
    migrationStatus: state.migrationStatus,

    // Методы
    loadBots,
    saveBotData,
    getDecryptedToken,
    saveToken,
    removeToken,
    getMaskedToken,
    getTokenInfo,
    migrateSingleBot,
    clearEncryptionKeys
  };
};