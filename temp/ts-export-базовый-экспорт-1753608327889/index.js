/**
 * TypeScript Test Bot
 * Тестовый бот для проверки TypeScript экспортера
 * 
 * Сгенерировано автоматически из конструктора ботов
 * Дата: 27.07.2025, 17:25:27
 */


const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');

// Загружаем конфигурацию
const config = require('./config.json');




// Создаем бота
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Состояние пользователей
const userStates = new Map();


// Переменные бота
const botVariables = {
  "message_count": {
    "type": "number",
    "defaultValue": 0,
    "description": "Количество сообщений"
  },
  "user_count": {
    "type": "number",
    "defaultValue": 1,
    "description": "Количество пользователей"
  }
};

// Обработчики команд

bot.onText(/\/start/,  async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`📨 Команда /start от пользователя ${userId}`);
  
  try {
    updateUserState(userId);
    // Отправляем сообщение: Welcome Message
    const message = replaceVariables(`Добро пожаловать! Это TypeScript экспорт.`, userId);
    await bot.sendMessage(chatId, message, { 
      parse_mode: 'HTML'
    });
    console.log('✅ Отправлено сообщение');
  } catch (error) {
    console.error('Ошибка обработки команды /start:', error);
    bot.sendMessage(chatId, 'Произошла ошибка при обработке команды.');
  }
});

bot.onText(/\/stats/,  async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`📨 Команда /stats от пользователя ${userId}`);
  
  try {
    updateUserState(userId);
    // Отправляем сообщение: Stats Message
    const message = replaceVariables(`📊 Статистика:\nСообщений: {{message_count}}\nПользователей: {{user_count}}`, userId);
    await bot.sendMessage(chatId, message, { 
      parse_mode: 'HTML'
    });
    console.log('✅ Отправлено сообщение');
  } catch (error) {
    console.error('Ошибка обработки команды /stats:', error);
    bot.sendMessage(chatId, 'Произошла ошибка при обработке команды.');
  }
});

// Обработчики сообщений


// Вспомогательные функции

function updateUserState(userId) {
  if (!userStates.has(userId)) {
    userStates.set(userId, {
      messageCount: 0,
      lastActivity: new Date(),
      variables: new Map()
    });
  }
  
  const state = userStates.get(userId);
  state.messageCount++;
  state.lastActivity = new Date();
}

function replaceVariables(text, userId) {
  let result = text;
  
  // Заменяем глобальные переменные
  for (const [key, variable] of Object.entries(botVariables)) {
    const placeholder = `{{${key}}}`;
    result = result.replace(new RegExp(placeholder, 'g'), variable.defaultValue);
  }
  
  // Заменяем пользовательские переменные
  const userState = userStates.get(userId);
  if (userState) {
    result = result.replace(/{{message_count}}/g, userState.messageCount);
    result = result.replace(/{{user_count}}/g, userStates.size);
  }
  
  return result;
}

// Запуск бота
console.log('🤖 Бот запущен!');
console.log('Название:', config.name);
console.log('Описание:', config.description);

bot.on('polling_error', (error) => {
  console.error('Ошибка polling:', error);
});

process.on('SIGINT', () => {
  console.log('\n🛑 Остановка бота...');
  
  bot.stopPolling();
  process.exit(0);
});
