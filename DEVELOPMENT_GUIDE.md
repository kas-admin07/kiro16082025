# 🛠️ Руководство разработчика Bot Constructor

*Обновлено: 04.08.2025 - После project-revision*

## 🚀 Быстрый старт

### 📋 Предварительные требования
- Node.js 18+ 
- npm или yarn
- Git

### ⚡ Запуск проекта
```bash
# 1. Клонировать репозиторий
git clone <repository-url>
cd bot-constructor

# 2. Установить зависимости
npm install

# 3. Запустить проект
start.bat
```

### 🌐 Доступ к интерфейсам
- **Основной интерфейс**: http://localhost:3002
- **React редактор**: http://localhost:3002 (автоматически)
- **API документация**: http://localhost:3002/api

## 🏗️ Архитектура проекта

### 📁 Структура проекта
```
bot-constructor/
├── 🌐 Frontend (React)
│   ├── frontend/src/components/     # React компоненты
│   ├── frontend/src/hooks/          # Кастомные хуки
│   ├── frontend/src/utils/          # Утилиты
│   └── frontend/src/types/          # TypeScript типы
├── 🛣️ Backend (Node.js)
│   ├── routes/                      # API маршруты
│   ├── utils/                       # Серверные утилиты
│   └── server.js                    # Основной сервер
├── 📊 Data
│   ├── data/bots/                   # Конфигурации ботов
│   ├── data/templates/              # Шаблоны ботов
│   └── data/users/                  # Данные пользователей
├── 🧪 Tests
│   └── test/                        # Тестовые файлы
└── 📚 Documentation
    ├── README.md                    # Основное руководство
    ├── ARCHITECTURE.md              # Архитектура
    └── API_REFERENCE.md             # API справка
```

### 🔧 Технологический стек

#### Frontend:
- **React 18** - UI библиотека
- **TypeScript** - типизация
- **Vite** - сборщик и dev сервер
- **React Flow** - визуальный редактор
- **CSS Modules** - стилизация

#### Backend:
- **Node.js** - серверная платформа
- **Express** - веб-фреймворк
- **JSON файлы** - хранение данных
- **Telegram Bot API** - интеграция с Telegram

## 🛠️ Разработка

### 🔄 Процесс разработки

#### 1. Работа с Frontend
```bash
# Запуск dev сервера (автоматически при start.bat)
cd frontend
npm run dev

# Сборка для продакшена
npm run build
```

#### 2. Работа с Backend
```bash
# Запуск сервера (автоматически при start.bat)
node server.js

# Запуск с отладкой
node --inspect server.js
```

#### 3. Тестирование
```bash
# Запуск всех тестов
cd test
node run-all-tests.js

# Запуск конкретного теста
node api-test.js
```

### 📝 Создание новых компонентов

#### React компонент:
```typescript
// frontend/src/components/MyComponent/MyComponent.tsx
import React from 'react';
import styles from './MyComponent.module.css';

interface MyComponentProps {
  title: string;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return (
    <div className={styles.container}>
      <h2>{title}</h2>
    </div>
  );
};
```

#### API маршрут:
```javascript
// routes/my-route.js
const express = require('express');
const router = express.Router();

router.get('/my-endpoint', (req, res) => {
  res.json({ message: 'Hello World' });
});

module.exports = router;
```

### 🎯 Работа со спецификациями

#### Структура спецификации:
```
.kiro/specs/feature-name/
├── requirements.md    # Требования
├── design.md         # Дизайн
└── tasks.md          # Задачи
```

#### Выполнение задач:
1. Открыть tasks.md
2. Найти задачу для выполнения
3. Отметить как "in progress"
4. Выполнить задачу
5. Отметить как "completed"

## 🧪 Тестирование

### 🔍 Типы тестов
- **Unit тесты** - отдельные функции и компоненты
- **Integration тесты** - взаимодействие компонентов
- **API тесты** - тестирование REST API
- **E2E тесты** - полные пользовательские сценарии

### ⚡ Запуск тестов
```bash
# Все тесты
cd test && node run-all-tests.js

# Конкретные тесты
node api-test.js           # API тесты
node system-test.js        # Системные тесты
node bot-schema-test.js    # Тесты схем ботов
```

## 🐛 Отладка

### 🔧 Инструменты отладки
- **React DevTools** - для React компонентов
- **Node.js Inspector** - для серверного кода
- **Console логи** - в браузере и терминале
- **Файлы логов** - в папке `logs/`

### 📊 Мониторинг
- **Логи сервера**: `logs/server.log`
- **Логи ботов**: `logs/bots/`
- **Статистика**: через API `/api/stats`

## 📚 Полезные ресурсы

### 📖 Документация
- [React Flow документация](https://reactflow.dev/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Express.js документация](https://expressjs.com/)

### 🛠️ Инструменты
- **VS Code** - рекомендуемый редактор
- **React DevTools** - расширение браузера
- **Postman** - тестирование API

## ❓ Часто задаваемые вопросы

### Q: Как добавить новый тип узла?
A: Создать компонент в `frontend/src/components/Editor/CustomNodes/` и добавить в `index.ts`

### Q: Как изменить API?
A: Модифицировать соответствующий файл в папке `routes/`

### Q: Как добавить новый шаблон бота?
A: Создать JSON файл в `data/templates/` и обновить `TemplateManager.js`

### Q: Где находятся стили?
A: CSS Modules файлы рядом с компонентами (`.module.css`)

## 🚀 Развертывание

### 🏠 Локальное развертывание
```bash
# Сборка frontend
cd frontend && npm run build

# Запуск продакшен сервера
node server.js
```

### 🐳 Docker развертывание
```bash
# Сборка образа
docker build -t bot-constructor .

# Запуск контейнера
docker run -p 3002:3002 bot-constructor
```

### 🥧 Raspberry Pi
Проект готов для развертывания на Raspberry Pi. Следуйте инструкциям в README.md.

---

**Удачной разработки!** 🎉