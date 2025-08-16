# Deployment модуль - Развертывание и конфигурация

## Структура модуля

### 01 - Настройка окружения
- `01-setup.md` - Первоначальная настройка
- `02-dependencies.md` - Установка зависимостей
- `03-environment-variables.md` - Переменные окружения
- `04-configuration.md` - Конфигурационные файлы

### 02 - Локальная разработка
- `01-development-setup.md` - Настройка для разработки
- `02-hot-reload.md` - Горячая перезагрузка
- `03-debugging.md` - Отладка приложения
- `04-testing.md` - Запуск тестов

### 03 - Продакшн развертывание
- `01-production-build.md` - Сборка для продакшн
- `02-raspberry-pi.md` - Развертывание на Raspberry Pi
- `03-docker.md` - Контейнеризация
- `04-systemd.md` - Настройка systemd сервиса

### 04 - Мониторинг и обслуживание
- `01-logging.md` - Система логирования
- `02-monitoring.md` - Мониторинг приложения
- `03-backup.md` - Резервное копирование
- `04-updates.md` - Обновление приложения

### 05 - Безопасность
- `01-security-checklist.md` - Чек-лист безопасности
- `02-ssl-setup.md` - Настройка SSL
- `03-firewall.md` - Настройка файрвола
- `04-access-control.md` - Контроль доступа

## Быстрый старт

### Требования
- Node.js 18+
- npm или yarn
- Git

### Установка
```bash
git clone <repository>
cd bot-constructor
npm install
cp .env.example .env
# Настройте переменные в .env
npm run dev
```

### Запуск в продакшн
```bash
npm run build
npm start
```

## Ключевые файлы

- `start.bat` - Скрипт запуска для Windows
- `package.json` - Зависимости и скрипты
- `.env.example` - Пример переменных окружения
- `frontend/vite.config.ts` - Конфигурация Vite
- `frontend/tsconfig.json` - Конфигурация TypeScript

## Переменные окружения

- `PORT` - Порт сервера (по умолчанию 3002)
- `NODE_ENV` - Окружение (development/production)
- `JWT_SECRET` - Секрет для JWT токенов
- `TELEGRAM_BOT_TOKEN` - Токен основного бота для авторизации