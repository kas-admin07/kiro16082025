"""
Python Export Test Bot
Тестовый бот для проверки экспорта в Python

Сгенерировано автоматически из конструктора ботов
Дата: 27.07.2025, 17:57:56
Python версия: 3.9
"""


import os
import json
import logging
from datetime import datetime
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
import telebot
from telebot import types
import requests
import sqlite3
from pathlib import Path


@dataclass
class UserState:
    """Состояние пользователя"""
    user_id: int
    message_count: int = 0
    last_activity: datetime = None
    variables: Dict[str, Any] = None
    
    def __post_init__(self):
        if self.last_activity is None:
            self.last_activity = datetime.now()
        if self.variables is None:
            self.variables = {}

class BotConstructor:
    """Основной класс бота"""
    
    def __init__(self, token: str):
        self.bot = telebot.TeleBot(token)
        self.user_states: Dict[int, UserState] = {}
        self.bot_variables = {
        "user_id": {
                "type": "string",
                "defaultValue": "0",
                "description": "ID пользователя"
        },
        "message_count": {
                "type": "number",
                "defaultValue": "0",
                "description": "Количество сообщений пользователя"
        },
        "bot_name": {
                "type": "string",
                "defaultValue": "Python Bot",
                "description": "Название бота"
        }
}
        
        self.setup_database()
        self.setup_handlers()
        
        # Настройка логирования
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        self.logger = logging.getLogger(__name__)

    def setup_database(self):
        """Настройка базы данных для хранения состояний"""
        self.db_path = Path('data/bot.db')
        self.db_path.parent.mkdir(exist_ok=True)
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_states (
                user_id INTEGER PRIMARY KEY,
                message_count INTEGER DEFAULT 0,
                last_activity TEXT,
                variables TEXT
            )
        ''')
        conn.commit()
        conn.close()

    def setup_handlers(self):
        """Настройка обработчиков сообщений"""
                self.bot.message_handler(commands=['start'])(self.handle_start)
        self.bot.message_handler(commands=['help'])(self.handle_help)
        self.bot.message_handler(commands=['python'])(self.handle_python)
        self.bot.message_handler(commands=['quiz'])(self.handle_quiz)
        self.bot.message_handler(content_types=['text'])(self.handle_message)
        self.bot.callback_query_handler(func=lambda call: True)(self.handle_callback)

    
    def handle_start(self, message: types.Message):
        """Обработчик команды /start"""
        chat_id = message.chat.id
        user_id = message.from_user.id
        
        self.logger.info(f"📨 Команда /start от пользователя {user_id}")
        
        try:
            self.update_user_state(user_id)
            # Отправляем сообщение: Welcome Message
            message_text = self.replace_variables("🐍 Добро пожаловать в Python бота!\n\nЭтот бот создан с помощью конструктора и экспортирован в Python код.\n\nВаш ID: {{user_id}}\nСообщений: {{message_count}}", user_id)
            
            self.bot.send_message(chat_id, message_text, parse_mode='HTML')
            self.logger.info(f"✅ Отправлено сообщение: {self.truncate_text(message_text)}")
        except Exception as e:
            self.logger.error(f"Ошибка обработки команды /start: {e}")
            self.bot.send_message(chat_id, "Произошла ошибка при обработке команды.")

    def handle_help(self, message: types.Message):
        """Обработчик команды /help"""
        chat_id = message.chat.id
        user_id = message.from_user.id
        
        self.logger.info(f"📨 Команда /help от пользователя {user_id}")
        
        try:
            self.update_user_state(user_id)
            # Отправляем сообщение: Help Message
            message_text = self.replace_variables("📚 <b>Справка по командам:</b>\n\n/start - Запуск бота\n/help - Эта справка\n/python - Информация о Python\n/quiz - Викторина\n\n🐍 Этот бот написан на Python!", user_id)
            
            self.bot.send_message(chat_id, message_text, parse_mode='HTML')
            self.logger.info(f"✅ Отправлено сообщение: {self.truncate_text(message_text)}")
        except Exception as e:
            self.logger.error(f"Ошибка обработки команды /help: {e}")
            self.bot.send_message(chat_id, "Произошла ошибка при обработке команды.")

    def handle_python(self, message: types.Message):
        """Обработчик команды /python"""
        chat_id = message.chat.id
        user_id = message.from_user.id
        
        self.logger.info(f"📨 Команда /python от пользователя {user_id}")
        
        try:
            self.update_user_state(user_id)
            # Отправляем сообщение: Python Info
            message_text = self.replace_variables("🐍 <b>Python - мощный язык программирования!</b>\n\n• Простой и читаемый синтаксис\n• Огромная экосистема библиотек\n• Отлично подходит для ботов\n• Поддерживает ООП и функциональное программирование\n\n<i>Этот бот создан с использованием pyTelegramBotAPI</i>", user_id)
            
            self.bot.send_message(chat_id, message_text, parse_mode='HTML')
            self.logger.info(f"✅ Отправлено сообщение: {self.truncate_text(message_text)}")
        except Exception as e:
            self.logger.error(f"Ошибка обработки команды /python: {e}")
            self.bot.send_message(chat_id, "Произошла ошибка при обработке команды.")

    def handle_quiz(self, message: types.Message):
        """Обработчик команды /quiz"""
        chat_id = message.chat.id
        user_id = message.from_user.id
        
        self.logger.info(f"📨 Команда /quiz от пользователя {user_id}")
        
        try:
            self.update_user_state(user_id)
            # Отправляем сообщение: Quiz Question
            message_text = self.replace_variables("🧠 <b>Викторина о Python!</b>\n\nВопрос: На каком языке написан этот бот?\n\nВыберите правильный ответ:", user_id)
            
            markup = types.InlineKeyboardMarkup()
            buttons_data = [[{"text":"A) JavaScript","callback_data":"quiz_a"},{"text":"B) Python","callback_data":"quiz_b"}],[{"text":"C) Java","callback_data":"quiz_c"},{"text":"D) C++","callback_data":"quiz_d"}]]
            for row in buttons_data:
                button_row = []
                for button in row:
                    btn = types.InlineKeyboardButton(
                        text=button['text'],
                        callback_data=button.get('callback_data'),
                        url=button.get('url')
                    )
                    button_row.append(btn)
                if button_row:
                    markup.row(*button_row)
            
            self.bot.send_message(chat_id, message_text, parse_mode='HTML', reply_markup=markup)
            self.logger.info(f"✅ Отправлено сообщение: {self.truncate_text(message_text)}")
        except Exception as e:
            self.logger.error(f"Ошибка обработки команды /quiz: {e}")
            self.bot.send_message(chat_id, "Произошла ошибка при обработке команды.")

    
    def handle_message(self, message: types.Message):
        """Обработчик текстовых сообщений"""
        # Пропускаем команды (они обрабатываются отдельно)
        if message.text and message.text.startswith('/'):
            return
            
        chat_id = message.chat.id
        user_id = message.from_user.id
        
        self.logger.info(f"💬 Сообщение от пользователя {user_id}: {self.truncate_text(message.text or 'медиа')}")
        
        try:
            self.update_user_state(user_id)
            
            # Сохраняем текст сообщения для использования в переменных
            if user_id in self.user_states:
                self.user_states[user_id].variables['message_text'] = message.text or ''
            
            # Проверяем условия для текстовых сообщений
            condition_nodes = []
            
            for condition in condition_nodes:
                if self.evaluate_condition(condition, message, user_id):
                    connected_actions = self.get_connected_actions_from_condition(condition['id'], True)
                    for action in connected_actions:
                        self.execute_action(action, chat_id, user_id, message)
                    return
            
            # Если условия не сработали, выполняем действия по умолчанию
            default_actions = self.get_connected_actions_from_condition('text-handler', False)
            for action in default_actions:
                self.execute_action(action, chat_id, user_id, message)
                
        except Exception as e:
            self.logger.error(f"Ошибка обработки сообщения: {e}")

    
    def handle_callback(self, call: types.CallbackQuery):
        """Обработчик callback запросов"""
        chat_id = call.message.chat.id
        user_id = call.from_user.id
        data = call.data
        
        self.logger.info(f"🔘 Callback от пользователя {user_id}: {data}")
        
        try:
            self.update_user_state(user_id)
            
            # Обработка callback данных
            if data.startswith('quiz_'):
                self.handle_quiz_answer(chat_id, user_id, data, call)
            else:
                self.logger.warning(f"Неизвестный callback: {data}")
                
            # Подтверждаем получение callback
            self.bot.answer_callback_query(call.id)
            
        except Exception as e:
            self.logger.error(f"Ошибка обработки callback: {e}")
            self.bot.answer_callback_query(call.id, text="Произошла ошибка")

    def handle_quiz_answer(self, chat_id: int, user_id: int, answer: str, call: types.CallbackQuery):
        """Обработчик ответов на викторину"""
        correct_answer = 'quiz_b'  # Python
        is_correct = answer == correct_answer
        
        response_text = (
            "🎉 Правильно! Этот бот действительно создан на Python" 
            if is_correct 
            else "❌ Неправильно. Правильный ответ: B) Python"
        )
        
        self.bot.edit_message_text(
            response_text,
            chat_id=chat_id,
            message_id=call.message.message_id,
            parse_mode='HTML'
        )

    
    def update_user_state(self, user_id: int):
        """Обновление состояния пользователя"""
        if user_id not in self.user_states:
            self.user_states[user_id] = UserState(user_id=user_id)
        
        state = self.user_states[user_id]
        state.message_count += 1
        state.last_activity = datetime.now()

    def replace_variables(self, text: str, user_id: int) -> str:
        """Замена переменных в тексте"""
        result = text
        
        # Заменяем глобальные переменные
        for key, variable in self.bot_variables.items():
            placeholder = f"{{{{{key}}}}}"
            default_value = variable.get('defaultValue', '')
            result = result.replace(placeholder, str(default_value))
        
        # Заменяем пользовательские переменные
        if user_id in self.user_states:
            state = self.user_states[user_id]
            result = result.replace('{{message_count}}', str(state.message_count))
            result = result.replace('{{user_count}}', str(len(self.user_states)))
            
            # Заменяем пользовательские переменные
            for key, value in state.variables.items():
                placeholder = f"{{{{{key}}}}}"
                result = result.replace(placeholder, str(value))
        
        return result

    def truncate_text(self, text: str, max_length: int = 100) -> str:
        """Обрезка текста до указанной длины"""
        if len(text) <= max_length:
            return text
        return text[:max_length - 3] + '...'

    def evaluate_condition(self, condition: Dict[str, Any], message: types.Message, user_id: int) -> bool:
        """Оценка условий для текстовых сообщений"""
        if condition['type'] == 'condition-text':
            text = (message.text or '').lower()
            conditions = condition['data'].get('conditions', [])
            
            for cond in conditions:
                value = cond['value'].lower()
                matches = False
                
                if cond['type'] == 'contains':
                    matches = value in text
                elif cond['type'] == 'equals':
                    matches = text == value
                elif cond['type'] == 'starts_with':
                    matches = text.startswith(value)
                elif cond['type'] == 'ends_with':
                    matches = text.endswith(value)
                
                if matches:
                    return condition['data'].get('operator') == 'OR' or matches
            
            return condition['data'].get('operator') == 'AND'
        
        return False

    def get_connected_actions_from_condition(self, node_id: str, is_true: bool) -> List[Dict[str, Any]]:
        """Получение связанных действий из условия"""
        edges = [{"id":"start-to-welcome","source":"start-command","target":"welcome-message"},{"id":"help-to-message","source":"help-command","target":"help-message"},{"id":"python-to-info","source":"python-command","target":"python-message"},{"id":"quiz-to-question","source":"quiz-command","target":"quiz-message"}]
        nodes = [{"id":"start-command","type":"trigger-command","position":{"x":100,"y":100},"data":{"label":"Start Command","command":"/start","description":"Команда запуска бота","color":"#3b82f6"}},{"id":"welcome-message","type":"action-send-message","position":{"x":400,"y":100},"data":{"label":"Welcome Message","text":"🐍 Добро пожаловать в Python бота!\\n\\nЭтот бот создан с помощью конструктора и экспортирован в Python код.\\n\\nВаш ID: {{user_id}}\\nСообщений: {{message_count}}","parseMode":"HTML","color":"#10b981"}},{"id":"help-command","type":"trigger-command","position":{"x":100,"y":250},"data":{"label":"Help Command","command":"/help","description":"Справка по командам","color":"#3b82f6"}},{"id":"help-message","type":"action-send-message","position":{"x":400,"y":250},"data":{"label":"Help Message","text":"📚 <b>Справка по командам:</b>\\n\\n/start - Запуск бота\\n/help - Эта справка\\n/python - Информация о Python\\n/quiz - Викторина\\n\\n🐍 Этот бот написан на Python!","parseMode":"HTML","color":"#10b981"}},{"id":"python-command","type":"trigger-command","position":{"x":100,"y":400},"data":{"label":"Python Info Command","command":"/python","description":"Информация о Python","color":"#3b82f6"}},{"id":"python-message","type":"action-send-message","position":{"x":400,"y":400},"data":{"label":"Python Info","text":"🐍 <b>Python - мощный язык программирования!</b>\\n\\n• Простой и читаемый синтаксис\\n• Огромная экосистема библиотек\\n• Отлично подходит для ботов\\n• Поддерживает ООП и функциональное программирование\\n\\n<i>Этот бот создан с использованием pyTelegramBotAPI</i>","parseMode":"HTML","color":"#10b981"}},{"id":"quiz-command","type":"trigger-command","position":{"x":100,"y":550},"data":{"label":"Quiz Command","command":"/quiz","description":"Викторина о Python","color":"#3b82f6"}},{"id":"quiz-message","type":"action-send-message","position":{"x":400,"y":550},"data":{"label":"Quiz Question","text":"🧠 <b>Викторина о Python!</b>\\n\\nВопрос: На каком языке написан этот бот?\\n\\nВыберите правильный ответ:","parseMode":"HTML","buttons":[[{"text":"A) JavaScript","callback_data":"quiz_a"},{"text":"B) Python","callback_data":"quiz_b"}],[{"text":"C) Java","callback_data":"quiz_c"},{"text":"D) C++","callback_data":"quiz_d"}]],"color":"#f59e0b"}}]
        
        connected_edges = [
            edge for edge in edges 
            if edge['source'] == node_id and 
            (edge.get('sourceHandle') == ('true' if is_true else 'false'))
        ]
        
        return [
            node for node in nodes 
            for edge in connected_edges 
            if node['id'] == edge['target']
        ]

    def execute_action(self, action: Dict[str, Any], chat_id: int, user_id: int, message: types.Message):
        """Выполнение действия"""
        action_type = action['type']
        
        if action_type == 'action-send-message':
            message_text = self.replace_variables(action['data']['text'], user_id)
            parse_mode = action['data'].get('parseMode', 'HTML')
            
            markup = None
            if action['data'].get('buttons'):
                markup = types.InlineKeyboardMarkup()
                for row in action['data']['buttons']:
                    button_row = []
                    for button in row:
                        if isinstance(button, dict):
                            btn = types.InlineKeyboardButton(
                                text=button['text'],
                                callback_data=button.get('callback_data'),
                                url=button.get('url')
                            )
                            button_row.append(btn)
                    if button_row:
                        markup.row(*button_row)
            
            self.bot.send_message(chat_id, message_text, parse_mode=parse_mode, reply_markup=markup)
            self.logger.info(f"✅ Отправлено сообщение: {self.truncate_text(message_text)}")
            
        elif action_type == 'action-send-media':
            media_url = self.replace_variables(action['data'].get('mediaUrl', 'https://picsum.photos/800/600'), user_id)
            caption = self.replace_variables(action['data'].get('caption', ''), user_id)
            parse_mode = action['data'].get('parseMode', 'HTML')
            
            self.bot.send_photo(chat_id, media_url, caption=caption, parse_mode=parse_mode)
            self.logger.info(f"✅ Отправлено медиа: {media_url}")
            
        elif action_type == 'action-integration':
            if self.options.includeIntegrations:
                try:
                    integration_variables = {
                        'user_id': user_id,
                        'username': message.from_user.username or 'Пользователь',
                        'current_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                    }
                    
                    result = self.execute_integration(action['id'], integration_variables)
                    
                    # Сохраняем результаты в переменные пользователя
                    if user_id in self.user_states:
                        label = action['data']['label'].lower()
                        for key, value in result.items():
                            self.user_states[user_id].variables[f"{label}_{key}"] = value
                    
                    self.logger.info(f"✅ Интеграция {action['data']['label']} выполнена")
                except Exception as e:
                    self.logger.error(f"❌ Ошибка интеграции {action['data']['label']}: {e}")
            else:
                self.logger.warning(f"⚠️ Интеграция {action['data']['label']} пропущена (отключена)")
        else:
            self.logger.warning(f"Неподдерживаемое действие: {action_type}")

    def start_polling(self):
        """Запуск бота в режиме polling"""
        self.logger.info("🤖 Бот запущен!")
        self.logger.info(f"Название: {self.get_config_value('name', 'Неизвестно')}")
        self.logger.info(f"Описание: {self.get_config_value('description', 'Нет описания')}")
        
        try:
            self.bot.polling(none_stop=True)
        except KeyboardInterrupt:
            self.logger.info("🛑 Остановка бота...")
            self.cleanup()
        except Exception as e:
            self.logger.error(f"Ошибка polling: {e}")

    def cleanup(self):
        """Очистка ресурсов при остановке"""
        # Сохраняем состояния пользователей в базу данных
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        for user_id, state in self.user_states.items():
            cursor.execute('''
                INSERT OR REPLACE INTO user_states 
                (user_id, message_count, last_activity, variables)
                VALUES (?, ?, ?, ?)
            ''', (
                user_id,
                state.message_count,
                state.last_activity.isoformat(),
                json.dumps(state.variables)
            ))
        
        conn.commit()
        conn.close()
        self.logger.info("✅ Состояния пользователей сохранены")

    def get_config_value(self, key: str, default: Any = None) -> Any:
        """Получение значения из конфигурации"""
        config = {
            'name': 'Python Export Test Bot',
            'description': 'Тестовый бот для проверки экспорта в Python',
            'version': '1.0.0'
        }
        return config.get(key, default)



if __name__ == "__main__":
    # Загружаем токен из переменных окружения
    token = os.getenv('TELEGRAM_BOT_TOKEN')
    if not token:
        print("❌ Ошибка: Не найден TELEGRAM_BOT_TOKEN в переменных окружения")
        print("💡 Создайте файл .env и добавьте: TELEGRAM_BOT_TOKEN=your_token_here")
        exit(1)
    
    # Создаем и запускаем бота
    bot = BotConstructor(token)
    bot.start_polling()

