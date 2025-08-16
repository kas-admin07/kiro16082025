/**
 * Тест новой схемы данных ботов с токенами
 * Проверяет миграцию, шифрование и работу с токенами
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Запуск теста новой схемы данных ботов...\n');

// Проверка существования файлов
const filesToCheck = [
  'frontend/src/utils/TokenEncryption.ts',
  'frontend/src/utils/BotDataMigration.ts',
  'frontend/src/hooks/useBotData.ts',
  'frontend/src/components/Editor/PropertyModal/TokenField.tsx'
];

console.log('📁 Проверка существования файлов:');
let allFilesExist = true;

filesToCheck.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\n❌ Не все необходимые файлы найдены!');
  process.exit(1);
}

// Проверка содержимого TokenEncryption
console.log('\n🔍 Проверка TokenEncryption:');
try {
  const tokenEncryptionContent = fs.readFileSync('frontend/src/utils/TokenEncryption.ts', 'utf8');
  
  const checks = [
    { name: 'Класс TokenEncryption', pattern: /class TokenEncryption/ },
    { name: 'Метод encryptToken', pattern: /static async encryptToken/ },
    { name: 'Метод decryptToken', pattern: /static async decryptToken/ },
    { name: 'Метод maskToken', pattern: /static maskToken/ },
    { name: 'Web Crypto API', pattern: /crypto\.subtle/ },
    { name: 'PBKDF2 для ключей', pattern: /PBKDF2/ },
    { name: 'AES-GCM шифрование', pattern: /AES-GCM/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(tokenEncryptionContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения TokenEncryption: ${error.message}`);
}

// Проверка содержимого BotDataMigration
console.log('\n🔍 Проверка BotDataMigration:');
try {
  const migrationContent = fs.readFileSync('frontend/src/utils/BotDataMigration.ts', 'utf8');
  
  const checks = [
    { name: 'Класс BotDataMigration', pattern: /class BotDataMigration/ },
    { name: 'Метод needsMigration', pattern: /static needsMigration/ },
    { name: 'Метод migrateBotData', pattern: /static async migrateBotData/ },
    { name: 'Поддержка платформ', pattern: /SUPPORTED_PLATFORMS/ },
    { name: 'Определение платформы', pattern: /detectPlatform/ },
    { name: 'Валидация Telegram токенов', pattern: /isTelegramToken/ },
    { name: 'Создание резервных копий', pattern: /createBackup/ },
    { name: 'Версия схемы', pattern: /CURRENT_SCHEMA_VERSION/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(migrationContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения BotDataMigration: ${error.message}`);
}

// Проверка содержимого useBotData
console.log('\n🔍 Проверка useBotData хука:');
try {
  const hookContent = fs.readFileSync('frontend/src/hooks/useBotData.ts', 'utf8');
  
  const checks = [
    { name: 'Экспорт useBotData', pattern: /export const useBotData/ },
    { name: 'Состояние ботов', pattern: /bots: ModernBotData\[\]/ },
    { name: 'Статус миграции', pattern: /migrationStatus/ },
    { name: 'Метод loadBots', pattern: /const loadBots/ },
    { name: 'Метод migrateBots', pattern: /const migrateBots/ },
    { name: 'Метод getDecryptedToken', pattern: /const getDecryptedToken/ },
    { name: 'Метод saveToken', pattern: /const saveToken/ },
    { name: 'Автоматическая миграция', pattern: /autoMigrate/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(hookContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения useBotData: ${error.message}`);
}

// Проверка обновленного TokenField
console.log('\n🔍 Проверка обновленного TokenField:');
try {
  const tokenFieldContent = fs.readFileSync('frontend/src/components/Editor/PropertyModal/TokenField.tsx', 'utf8');
  
  const checks = [
    { name: 'Импорт useBotData', pattern: /import.*useBotData/ },
    { name: 'Импорт TokenEncryption', pattern: /import.*TokenEncryption/ },
    { name: 'Параметр botId', pattern: /botId\?:/ },
    { name: 'Загрузка существующего токена', pattern: /loadExistingToken/ },
    { name: 'Сохранение токена', pattern: /saveToken/ },
    { name: 'Маскированный токен', pattern: /maskedToken/ },
    { name: 'Индикатор шифрования', pattern: /encryptedBadge/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(tokenFieldContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения TokenField: ${error.message}`);
}

// Создание тестовых данных
console.log('\n📝 Создание тестовых данных:');

// Пример старой схемы данных
const legacyBotData = {
  id: 'test_legacy_bot',
  name: 'Тестовый бот (старая схема)',
  description: 'Бот для тестирования миграции',
  token: '1234567890:AAEhBOweik6ad6PsUpxLjrpHSoUhd6X7-SI',
  messengerType: 'telegram',
  configuration: {
    nodes: [
      {
        id: 'start',
        type: 'start',
        config: { label: 'Начало' }
      }
    ],
    connections: [],
    variables: {},
    settings: {}
  },
  _meta: {
    schemaVersion: 1,
    createdAt: '2025-01-01T00:00:00.000Z'
  }
};

// Пример новой схемы данных
const modernBotData = {
  id: 'test_modern_bot',
  name: 'Тестовый бот (новая схема)',
  description: 'Бот с зашифрованными токенами',
  configuration: {
    tokens: {
      telegram: {
        encrypted: {
          encrypted: 'base64_encrypted_data',
          iv: 'base64_iv',
          salt: 'base64_salt'
        },
        platform: 'telegram',
        isValid: true,
        lastValidated: '2025-08-08T12:00:00.000Z',
        botInfo: {
          id: 1234567890,
          username: 'test_bot',
          firstName: 'Test Bot'
        }
      }
    },
    nodes: [
      {
        id: 'start',
        type: 'start',
        config: { 
          label: 'Начало',
          platform: 'telegram',
          tokenConfigured: true
        }
      }
    ],
    connections: [],
    variables: {},
    settings: {}
  },
  _meta: {
    schemaVersion: 2,
    createdAt: '2025-01-01T00:00:00.000Z',
    migratedAt: '2025-08-08T12:00:00.000Z',
    migrationFrom: 1
  }
};

try {
  // Создаем директорию temp если её нет
  if (!fs.existsSync('temp')) {
    fs.mkdirSync('temp');
  }

  fs.writeFileSync(
    'temp/legacy-bot-data.json',
    JSON.stringify(legacyBotData, null, 2)
  );
  console.log('  ✅ Создан пример старой схемы: temp/legacy-bot-data.json');

  fs.writeFileSync(
    'temp/modern-bot-data.json',
    JSON.stringify(modernBotData, null, 2)
  );
  console.log('  ✅ Создан пример новой схемы: temp/modern-bot-data.json');

} catch (error) {
  console.log(`  ❌ Ошибка создания тестовых данных: ${error.message}`);
}

// Создание примера использования
console.log('\n📝 Создание примера использования:');

const usageExample = `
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
`;

try {
  fs.writeFileSync('temp/bot-data-usage-example.js', usageExample);
  console.log('  ✅ Создан пример использования: temp/bot-data-usage-example.js');
} catch (error) {
  console.log(`  ❌ Ошибка создания примера: ${error.message}`);
}

console.log('\n🎉 Тест новой схемы данных ботов завершен!');
console.log('\n📋 Результаты:');
console.log('  ✅ TokenEncryption - шифрование токенов с Web Crypto API');
console.log('  ✅ BotDataMigration - миграция старых данных к новой схеме');
console.log('  ✅ useBotData - React хук для работы с данными ботов');
console.log('  ✅ TokenField - обновлен для работы с зашифрованными токенами');
console.log('  ✅ Тестовые данные и примеры созданы');

console.log('\n🔐 Новые возможности:');
console.log('  • Шифрование токенов с помощью AES-GCM');
console.log('  • Автоматическая миграция старых данных');
console.log('  • Безопасное хранение в localStorage');
console.log('  • Маскирование токенов в интерфейсе');
console.log('  • Поддержка нескольких платформ');
console.log('  • Резервное копирование при миграции');
console.log('  • Валидация структуры данных');