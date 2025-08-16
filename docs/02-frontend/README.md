# Frontend модуль

## Структура модуля

### 01 - Архитектура React приложения
- `01-architecture.md` - Общая архитектура frontend
- `02-vite-setup.md` - Настройка Vite и TypeScript
- `03-component-structure.md` - Структура компонентов

### 02 - Визуальный редактор
- `01-react-flow-integration.md` - Интеграция React Flow
- `02-custom-nodes.md` - Кастомные узлы
- `03-node-library.md` - [УДАЛЕНО] Библиотека узлов → заменена на UnifiedNodePanel
- `04-multi-node-system.md` - Система мульти-узлов
- `05-module-integration.md` - Интеграция модулей редактора (Панель модулей, UnifiedNodePanel)
- `06-performance-optimization.md` - Оптимизация производительности и отладка

### 03 - Компоненты интерфейса
- `01-dashboard.md` - Главная панель
- `02-editor.md` - Редактор ботов
- `03-property-panel.md` - Панель свойств
- `04-validation-panel.md` - Панель валидации

### 04 - Система состояния
- `01-context-api.md` - React Context
- `02-hooks.md` - Кастомные хуки
- `03-state-management.md` - Управление состоянием

### 05 - Стилизация
- `01-css-modules.md` - CSS Modules
- `02-component-styles.md` - Стили компонентов
- `03-responsive-design.md` - Адаптивный дизайн

### 06 - Утилиты и хелперы
- `01-api-client.md` - Клиент для API
- `02-validation.md` - Валидация на клиенте
- `03-localization.md` - Система локализации

## Ключевые файлы

- `frontend/src/App.tsx` - Главный компонент
- `frontend/src/components/Editor/Editor.tsx` - Визуальный редактор
- `frontend/src/components/Dashboard/Dashboard.tsx` - Дашборд
- `frontend/src/context/AppContext.tsx` - Глобальное состояние

## Технологический стек

- React 18 - UI библиотека
- TypeScript - типизация
- Vite - сборщик
- React Flow - визуальный редактор
- CSS Modules - стилизация
- Vitest - тестирование