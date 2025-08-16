
// Пример использования новой системы данных ботов

import React from 'react';
import { useBotData } from './hooks/useBotData';
import TokenField from './components/Editor/PropertyModal/TokenField';

const BotTokenManager = ({ botId }) => {
  const { 
    bots, 
    loading, 
    getDecryptedToken, 
    saveToken, 
    getMaskedToken,
    migrationStatus 
  } = useBotData({
    autoMigrate: true,
    validateTokens: true
  });

  // Получение расшифрованного токена
  const handleGetToken = async () => {
    try {
      const token = await getDecryptedToken(botId, 'telegram');
      console.log('Расшифрованный токен:', token);
    } catch (error) {
      console.error('Ошибка получения токена:', error);
    }
  };

  // Сохранение нового токена
  const handleSaveToken = async (newToken) => {
    try {
      await saveToken(botId, 'telegram', newToken, {
        isValid: true,
        botInfo: { id: 123, username: 'my_bot' }
      });
      console.log('Токен сохранен и зашифрован');
    } catch (error) {
      console.error('Ошибка сохранения токена:', error);
    }
  };

  if (loading) {
    return <div>Загрузка ботов...</div>;
  }

  return (
    <div>
      <h3>Управление токенами бота</h3>
      
      {/* Статус миграции */}
      {migrationStatus.needed > 0 && (
        <div className="migration-status">
          Миграция: {migrationStatus.completed}/{migrationStatus.needed} завершено
        </div>
      )}

      {/* Поле для ввода токена */}
      <TokenField
        field={{
          id: 'botToken',
          label: 'Токен бота',
          type: 'token',
          value: '',
          platform: 'telegram',
          required: true
        }}
        botId={botId}
        onChange={(id, value) => {
          console.log('Токен изменен:', value);
        }}
      />

      <button onClick={handleGetToken}>
        Получить расшифрованный токен
      </button>
    </div>
  );
};

// Пример миграции данных
import BotDataMigration from './utils/BotDataMigration';

const migrateLegacyBot = async (legacyData) => {
  // Проверяем нужна ли миграция
  if (BotDataMigration.needsMigration(legacyData)) {
    console.log('Начинаем миграцию бота:', legacyData.name);
    
    // Создаем резервную копию
    const backupKey = BotDataMigration.createBackup(legacyData);
    
    try {
      // Мигрируем данные
      const modernData = await BotDataMigration.migrateBotData(legacyData);
      console.log('Миграция завершена успешно');
      
      return modernData;
    } catch (error) {
      console.error('Ошибка миграции:', error);
      
      // Восстанавливаем из резервной копии
      const restored = BotDataMigration.restoreFromBackup(backupKey);
      return restored;
    }
  }
  
  return legacyData;
};

export { BotTokenManager, migrateLegacyBot };
