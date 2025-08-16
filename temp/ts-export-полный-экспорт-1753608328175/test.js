/**
 * Простые тесты для бота
 */

console.log('🧪 Запуск тестов...');

// Тест 1: Проверка конфигурации
try {
  const config = require('./config.json');
  console.log('✅ Тест 1: Конфигурация загружена');
  console.log(`   Название: ${config.name}`);
} catch (error) {
  console.log('❌ Тест 1: Ошибка загрузки конфигурации');
}

// Тест 2: Проверка зависимостей
try {
  const TelegramBot = require('node-telegram-bot-api');
  console.log('✅ Тест 2: Telegram Bot API доступен');
} catch (error) {
  console.log('❌ Тест 2: Telegram Bot API недоступен');
}


// Тест 3: Проверка утилит
try {
  const BotUtils = require('./utils');
  const time = BotUtils.formatTime(new Date());
  console.log('✅ Тест 3: Утилиты работают');
  console.log(`   Время: ${time}`);
} catch (error) {
  console.log('❌ Тест 3: Ошибка утилит');
}

// Тест 4: Проверка менеджера состояний
try {
  const StateManager = require('./state-manager');
  const stateManager = new StateManager();
  stateManager.updateUserActivity(12345);
  console.log('✅ Тест 4: Менеджер состояний работает');
} catch (error) {
  console.log('❌ Тест 4: Ошибка менеджера состояний');
}


// Тест 5: Проверка интеграций
try {
  const IntegrationManager = require('./integrations');
  const integrationManager = new IntegrationManager();
  console.log('✅ Тест 5: Менеджер интеграций загружен');
} catch (error) {
  console.log('❌ Тест 5: Ошибка менеджера интеграций');
}

console.log('\n🎉 Тесты завершены!');
