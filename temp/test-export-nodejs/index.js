/**
 * Тестовый экспортированный бот
 * Бот для тестирования системы экспорта в Node.js код
 * 
 * Сгенерировано автоматически из конструктора ботов
 * Дата: 26.07.2025, 20:23:32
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
  "bot_name": {
    "type": "string",
    "defaultValue": "Тестовый бот",
    "description": "Название бота"
  },
  "welcome_message": {
    "type": "string",
    "defaultValue": "Добро пожаловать!",
    "description": "Приветственное сообщение"
  }
};

// Обработчики команд

bot.onText(/\/start/,  async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`📨 Команда /start от пользователя ${userId}`);
  
  try {
    updateUserState(userId);
    // Отправляем сообщение: Приветственное сообщение
    const message = replaceVariables(`Привет! Я {{bot_name}}. {{welcome_message}}

Вы отправили {{message_count}} сообщений.
Всего пользователей: {{user_count}}`, userId);
    await bot.sendMessage(chatId, message, { 
      parse_mode: 'HTML' 
    });
    console.log('✅ Отправлено сообщение');
  } catch (error) {
    console.error('Ошибка обработки команды /start:', error);
    bot.sendMessage(chatId, 'Произошла ошибка при обработке команды.');
  }
});

bot.onText(/\/help/,  async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`📨 Команда /help от пользователя ${userId}`);
  
  try {
    updateUserState(userId);
    // Отправляем сообщение: Сообщение справки
    const message = replaceVariables(`🤖 <b>Доступные команды:</b>

/start - Начать работу
/help - Показать эту справку
/info - Информация о боте`, userId);
    await bot.sendMessage(chatId, message, { 
      parse_mode: 'HTML' 
    });
    console.log('✅ Отправлено сообщение');
  } catch (error) {
    console.error('Ошибка обработки команды /help:', error);
    bot.sendMessage(chatId, 'Произошла ошибка при обработке команды.');
  }
});

bot.onText(/\/info/,  async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`📨 Команда /info от пользователя ${userId}`);
  
  try {
    updateUserState(userId);
    // Отправляем сообщение: Информационное сообщение
    const message = replaceVariables(`📊 <b>Информация о боте:</b>

• Название: {{bot_name}}
• Ваших сообщений: {{message_count}}
• Всего пользователей: {{user_count}}`, userId);
    await bot.sendMessage(chatId, message, { 
      parse_mode: 'HTML' 
    });
    console.log('✅ Отправлено сообщение');
  } catch (error) {
    console.error('Ошибка обработки команды /info:', error);
    bot.sendMessage(chatId, 'Произошла ошибка при обработке команды.');
  }
});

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
    result = result.replace(new RegExp(placeholder, 'g'), variable.defaultValue || '');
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
