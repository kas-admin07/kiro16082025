# Индекс файлов проекта Bot Constructor

**Дата обновления:** 16.08.2025  
**Версия:** 2.2  
**Статус:** Документация улучшенных узлов завершена, все URL обновлены на порт 3002  

## 📁 01 - Backend модуль (Node.js + Express)

### 01.01 - Основные файлы сервера
- `server.js` - Главный файл Express сервера
- `package.json` - Зависимости и скрипты Node.js
- `.env.example` - Пример переменных окружения
- `start.bat` - Скрипт запуска для Windows

### 01.02 - API маршруты (routes/)
- `routes/bots.js` - CRUD операции с ботами
- `routes/runtime.js` - Управление выполнением ботов
- `routes/webhooks.js` - Обработка webhook'ов от мессенджеров
- `routes/templates.js` - Система шаблонов ботов
- `routes/visual-schemas.js` - API для визуальных схем
- `routes/export.js` - ✨ **ОБНОВЛЕН** Экспорт конфигураций с интеграцией ExecutionEngine
- `routes/platforms.js` - Управление платформами
- `routes/help.js` - Справочная информация
- `routes/integrations.js` - Интеграции с внешними сервисами
- `routes/canvas-log.js` - Логирование действий на канвасе
- `routes/deployment-no-auth.js` - Развертывание без авторизации
- `routes/stats-no-auth.js` - Статистика без авторизации
- `routes/node-dictionary.js` - ✨ **НОВЫЙ** API для словаря узлов

### 01.03 - Утилиты и менеджеры (utils/)
- `utils/BotRuntime.js` - Основная среда выполнения ботов
- `utils/ExecutionEngine.js` - Движок выполнения логики ботов
- `utils/NodeProcessor.js` - Обработчик узлов схемы
- `utils/FileStorage.js` - Система файлового хранения
- `utils/DataManager.js` - Менеджер данных
- `utils/SchemaValidator.js` - Валидатор схем (backend)
- `utils/MessengerAdapter.js` - Базовый адаптер мессенджеров
- `utils/TelegramAdapter.js` - Адаптер для Telegram
- `utils/MaxAdapter.js` - Адаптер для Max мессенджера
- `utils/MessengerAdapterFactory.js` - Фабрика адаптеров
- `utils/BotDeploymentManager.js` - Менеджер развертывания ботов
- `utils/TokenManager.js` - Управление токенами
- `utils/ProcessManager.js` - Управление процессами
- `utils/Logger.js` - Система логирования
- `utils/TemplateManager.js` - Менеджер шаблонов

## 📁 02 - Frontend модуль (React + TypeScript + Vite)

### 02.01 - Основные файлы
- `frontend/package.json` - Зависимости и скрипты frontend
- `frontend/vite.config.ts` - Конфигурация Vite
- `frontend/tsconfig.json` - Конфигурация TypeScript
- `frontend/tsconfig.node.json` - TypeScript для Node.js
- `frontend/tsconfig.build.json` - Конфигурация сборки
- `frontend/index.html` - Главный HTML файл
- `frontend/src/main.tsx` - Точка входа React приложения

### 02.02 - Главные компоненты
- `frontend/src/App.tsx` - Главный компонент приложения
- `frontend/src/App.css` - Стили главного компонента
- `frontend/src/index.css` - Глобальные стили

### 02.03 - Визуальный редактор (components/Editor/)
- `frontend/src/components/Editor/Editor.tsx` - Главный компонент редактора
- `frontend/src/components/Editor/Editor.module.css` - Стили редактора

#### 02.03.01 - Система мульти-узлов (MultiNode/)
- `frontend/src/components/Editor/MultiNode/MultiNode.tsx` - Основной компонент
- `frontend/src/components/Editor/MultiNode/MultiNode.module.css` - Стили
- `frontend/src/components/Editor/MultiNode/MultiNode.test.tsx` - Тесты
- `frontend/src/components/Editor/MultiNode/NodeExpander.tsx` - Кнопка сворачивания
- `frontend/src/components/Editor/MultiNode/useMultiNodeState.ts` - Хук состояния
- `frontend/src/components/Editor/MultiNode/types.ts` - TypeScript интерфейсы
- `frontend/src/components/Editor/MultiNode/index.ts` - Экспорты модуля

#### 02.03.02 - Реестр узлов (NodeRegistry/)
- `frontend/src/components/Editor/NodeRegistry/NodeRegistry.ts` - Реестр типов узлов
- `frontend/src/components/Editor/NodeRegistry/UnifiedNodeRenderer.tsx` - Единый рендерер
- `frontend/src/components/Editor/NodeRegistry/UnifiedNodeRenderer.module.css` - Стили рендерера
- `frontend/src/components/Editor/NodeRegistry/NodePreviewGenerator.tsx` - Генератор превью
- `frontend/src/components/Editor/NodeRegistry/useNodeRegistry.ts` - Хук реестра
- `frontend/src/components/Editor/NodeRegistry/types.ts` - Типы реестра
- `frontend/src/components/Editor/NodeRegistry/index.ts` - Экспорты модуля

#### 02.03.03 - Логирование канваса (CanvasLogger/)
- `frontend/src/components/Editor/CanvasLogger/CanvasLogger.ts` - Основной логгер
- `frontend/src/components/Editor/CanvasLogger/useCanvasLogger.ts` - Хук логгера
- `frontend/src/components/Editor/CanvasLogger/types.ts` - Типы логгера

#### 02.03.04 - Кастомные узлы (CustomNodes/)
- `frontend/src/components/Editor/CustomNodes/index.ts` - Экспорты всех узлов
- `frontend/src/components/Editor/CustomNodes/CustomNodes.module.css` - Общие стили
- `frontend/src/components/Editor/CustomNodes/CustomNodes.test.tsx` - Тесты узлов
- `frontend/src/components/Editor/CustomNodes/EntryPointNode.tsx` - Узел точки входа
- `frontend/src/components/Editor/CustomNodes/InteractiveMenuNode.tsx` - Интерактивное меню
- `frontend/src/components/Editor/CustomNodes/SwitchNode.tsx` - Узел переключения
- `frontend/src/components/Editor/CustomNodes/ActionNode.tsx` - Узел действия
- `frontend/src/components/Editor/CustomNodes/ConditionNode.tsx` - Узел условия
- `frontend/src/components/Editor/CustomNodes/TriggerNode.tsx` - Узел триггера
- `frontend/src/components/Editor/CustomNodes/CommandTriggerNode.tsx` - Триггер команды
- `frontend/src/components/Editor/CustomNodes/TextConditionNode.tsx` - Текстовое условие
- `frontend/src/components/Editor/CustomNodes/MediaActionNode.tsx` - Медиа действие
- `frontend/src/components/Editor/CustomNodes/ScenarioNode.tsx` - Узел сценария
- `frontend/src/components/Editor/CustomNodes/IntegrationNode.tsx` - Узел интеграции
- `frontend/src/components/Editor/CustomNodes/DataNode.tsx` - Узел данных
- `frontend/src/components/Editor/CustomNodes/WebhookNode.tsx` - Webhook узел
- `frontend/src/components/Editor/CustomNodes/StartNode.tsx` - Стартовый узел

#### 02.03.05 - Унифицированная панель узлов (UnifiedNodePanel/) ✨ ОБНОВЛЕНО
- `frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx` - ✨ **ОБНОВЛЕНО** Интеграция с NodeDictionaryService
- `frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css` - Стили панели
- `frontend/src/components/Editor/UnifiedNodePanel/NodeItem.tsx` - Элемент узла
- `frontend/src/components/Editor/UnifiedNodePanel/NodeItem.module.css` - Стили элемента
- `frontend/src/components/Editor/UnifiedNodePanel/nodeCategories.ts` - Конфигурация категорий
- `frontend/src/components/Editor/UnifiedNodePanel/types.ts` - TypeScript интерфейсы
- `frontend/src/components/Editor/UnifiedNodePanel/index.ts` - Экспорты модуля

#### 02.03.06 - Библиотека узлов (NodeLibrary/) [УДАЛЕНО 11.08.2025]
- ❌ **УДАЛЕНО:** NodeLibrary заменен на UnifiedNodePanel
- ✅ **ИСПОЛЬЗУЕТСЯ:** UnifiedNodePanel как единая панель узлов

#### 02.03.07 - Модальное окно свойств (PropertyModal/) ⭐ ОБНОВЛЕНО
- `frontend/src/components/Editor/PropertyModal/PropertyModal.tsx` - Основной компонент
- `frontend/src/components/Editor/PropertyModal/PropertyModal.module.css` - Стили модального окна
- `frontend/src/components/Editor/PropertyModal/types.ts` - TypeScript интерфейсы
- `frontend/src/components/Editor/PropertyModal/TokenField.tsx` - Компонент для работы с токенами ⭐ НОВОЕ
- `frontend/src/components/Editor/PropertyModal/index.ts` - Экспорты модуля

#### 02.03.08 - Валидация токенов ⭐ НОВОЕ
- `frontend/src/utils/TokenValidator.ts` - Утилита валидации токенов мессенджеров
- `frontend/src/hooks/useTokenValidator.ts` - React hook для валидации токенов

#### 02.03.09 - Панель свойств [УДАЛЕНО - 2024]
- Панель свойств (PropertyPanel) была удалена и заменена на модальное окно PropertyModal
- Все функции редактирования свойств узлов теперь доступны через PropertyModal
- Удалены файлы: PropertyPanel.tsx, PropertyPanel.module.css и вся папка PropertyPanel/

#### 02.03.07 - Панель валидации (ValidationPanel/)
- `frontend/src/components/Editor/ValidationPanel/ValidationPanel.tsx` - Панель ошибок
- `frontend/src/components/Editor/ValidationPanel/ValidationPanel.module.css` - Стили
- `frontend/src/components/Editor/ValidationPanel/ValidationPanel.test.tsx` - Тесты

#### 02.03.08 - Редактор кнопок (ButtonEditor/)
- `frontend/src/components/Editor/ButtonEditor/ButtonEditor.tsx` - Редактор кнопок
- `frontend/src/components/Editor/ButtonEditor/ButtonEditor.module.css` - Стили

#### 02.03.09 - Цветные зоны (ColorZones/)
- `frontend/src/components/Editor/ColorZones/ColorZone.tsx` - Компонент цветной зоны
- `frontend/src/components/Editor/ColorZones/ColorZone.module.css` - Стили зоны
- `frontend/src/components/Editor/ColorZones/ColorZonesManager.tsx` - Менеджер зон
- `frontend/src/components/Editor/ColorZones/ColorZonesManager.module.css` - Стили менеджера
- `frontend/src/components/Editor/ColorZones/ColorPalette.tsx` - Палитра цветов
- `frontend/src/components/Editor/ColorZones/ColorPalette.module.css` - Стили палитры
- `frontend/src/components/Editor/ColorZones/useColorZones.ts` - Хук цветных зон
- `frontend/src/components/Editor/ColorZones/types.ts` - Типы цветных зон
- `frontend/src/components/Editor/ColorZones/index.ts` - Экспорты модуля

#### 02.03.10 - Двунаправленные стрелки (BidirectionalEdge/)
- `frontend/src/components/Editor/BidirectionalEdge/BidirectionalEdge.tsx` - Основной компонент
- `frontend/src/components/Editor/BidirectionalEdge/BidirectionalEdge.module.css` - Стили
- `frontend/src/components/Editor/BidirectionalEdge/EdgeTypes.tsx` - Типы стрелок
- `frontend/src/components/Editor/BidirectionalEdge/EditableEdgeLabel.tsx` - Редактируемые метки
- `frontend/src/components/Editor/BidirectionalEdge/EditableEdgeLabel.module.css` - Стили меток
- `frontend/src/components/Editor/BidirectionalEdge/useEdgeNavigation.ts` - Хук навигации
- `frontend/src/components/Editor/BidirectionalEdge/edgeTypeDetector.ts` - Детектор типов
- `frontend/src/components/Editor/BidirectionalEdge/types.ts` - Типы стрелок
- `frontend/src/components/Editor/BidirectionalEdge/index.ts` - Экспорты модуля

#### 02.03.11 - Расположение кнопок (ButtonLayout/)
- `frontend/src/components/Editor/ButtonLayout/ButtonLayoutRenderer.tsx` - Рендерер кнопок
- `frontend/src/components/Editor/ButtonLayout/ButtonLayoutRenderer.module.css` - Стили рендерера
- `frontend/src/components/Editor/ButtonLayout/ButtonLayoutSelector.tsx` - Селектор макета
- `frontend/src/components/Editor/ButtonLayout/ButtonLayoutSelector.module.css` - Стили селектора
- `frontend/src/components/Editor/ButtonLayout/types.ts` - Типы макетов
- `frontend/src/components/Editor/ButtonLayout/index.ts` - Экспорты модуля

#### 02.03.12 - Интеграция модулей (ModuleIntegration/) ✅ **ЗАВЕРШЕНО**
- `frontend/src/components/Editor/ModuleIntegration/ModuleManager.ts` - Центральный менеджер
- `frontend/src/components/Editor/ModuleIntegration/useModuleManager.ts` - React хук
- `frontend/src/components/Editor/ModuleIntegration/ModuleStatusPanel.tsx` - Панель статуса
- `frontend/src/components/Editor/ModuleIntegration/ModuleStatusPanel.module.css` - Стили панели
- `frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx` - Интегрированный редактор ✅ **ИСПРАВЛЕН**
- `frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css` - Стили редактора
- `frontend/src/components/Editor/ModuleIntegration/DataAdapter.ts` - Адаптер данных ✅ **НОВОЕ**
  - Конвертация между форматом приложения и ReactFlow
  - Поддержка модульных данных, исправление поврежденных данных
  - Миграция между версиями, проверка совместимости
- `frontend/src/components/Editor/Editor.tsx` - Основной редактор ✅ **ИНТЕГРИРОВАН**
  - Заменена реализация на IntegratedEditor с модульной системой
  - Ленивая загрузка, Error Boundary, интеграция DataAdapter
- `frontend/src/components/Editor/Editor.tsx.backup` - Резервная копия старого редактора ✅ **НОВОЕ**
- `frontend/src/components/Editor/ModuleIntegration/index.ts` - Экспорты модуля

#### 02.03.13 - Контекстные меню (ContextMenus/) ✅ **НОВОЕ**
- `frontend/src/components/Editor/ContextMenus/NodeContextMenu.tsx` - Контекстное меню для узлов (8KB)
- `frontend/src/components/Editor/ContextMenus/NodeContextMenu.module.css` - Стили контекстного меню (7KB)
- `frontend/src/components/Editor/ContextMenus/index.ts` - Экспорты и хук useContextMenu (2KB)
  - ✅ Правый клик по узлам с полным набором действий
  - ✅ Создание и управление цветовыми зонами (8 цветов)
  - ✅ Копирование, дублирование и удаление узлов
  - ✅ Адаптивный дизайн с анимациями и темной темой
  - ✅ Полная интеграция в SimplifiedEditor

#### 02.03.14 - Упрощенный редактор (SimplifiedEditor/) ✅ **ЗАВЕРШЕНО**
- `frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx` - Основной компонент упрощенного редактора (20KB)
- `frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css` - Стили упрощенного редактора (9KB)
- `frontend/src/components/Editor/SimplifiedEditor/index.ts` - Экспорты и типы модуля (2KB)
  - ✅ Упрощенная архитектура без панели модулей
  - ✅ Встроенные функции всех модулей (ColorZones, BidirectionalEdge, MultiNode, CanvasLogger)
  - ✅ Опциональные настройки для включения/выключения функций
  - ✅ Полная совместимость с существующими компонентами
  - ✅ Успешная сборка TypeScript без ошибок
  - ✅ Комплексное тестирование (test/simplified-editor-test.js)

#### 02.03.15 - Инструменты отладки (DebugTools/) ✅ **НОВОЕ**
- `frontend/src/components/Editor/DebugTools/LogViewer.tsx` - Просмотрщик логов
- `frontend/src/components/Editor/DebugTools/LogViewer.module.css` - Стили логов
- `frontend/src/components/Editor/DebugTools/PerformanceMonitor.tsx` - Монитор производительности
- `frontend/src/components/Editor/DebugTools/PerformanceMonitor.module.css` - Стили монитора
- `frontend/src/components/Editor/DebugTools/LazyComponentLoader.tsx` - Ленивая загрузка
- `frontend/src/components/Editor/DebugTools/LazyComponentLoader.module.css` - Стили загрузчика
- `frontend/src/components/Editor/DebugTools/OptimizedMultiNode.tsx` - Оптимизированный узел
- `frontend/src/components/Editor/DebugTools/OptimizedMultiNode.module.css` - Стили узла
- `frontend/src/components/Editor/DebugTools/index.ts` - Экспорты и утилиты

#### 02.03.16 - Вспомогательные модули
- `frontend/src/components/Editor/context/EditorContext.tsx` - Контекст редактора
- `frontend/src/components/Editor/hooks/useEditorState.ts` - Хук состояния редактора
- `frontend/src/components/Editor/components/EditorHeader.tsx` - Заголовок редактора
- `frontend/src/components/Editor/utils/nodeHelpers.ts` - Утилиты для узлов

### 02.04 - Дашборд (Dashboard/)
- `frontend/src/components/Dashboard/Dashboard.tsx` - Главная панель
- `frontend/src/components/Dashboard/Dashboard.module.css` - Стили дашборда

### 02.05 - Настройки (Settings/)
- `frontend/src/components/Settings/PlatformSettings.tsx` - Настройки платформ
- `frontend/src/components/Settings/PlatformSettings.module.css` - Стили настроек

### 02.06 - Общие компоненты
- `frontend/src/components/LoadingSpinner/LoadingSpinner.tsx` - Спиннер загрузки
- `frontend/src/components/LoadingSpinner/LoadingSpinner.module.css` - Стили спиннера
- `frontend/src/components/Notifications/NotificationSystem.tsx` - Система уведомлений
- `frontend/src/components/Notifications/NotificationSystem.module.css` - Стили уведомлений
- `frontend/src/components/ErrorBoundary/ErrorBoundary.tsx` - Обработчик ошибок
- `frontend/src/components/ErrorBoundary/ErrorBoundary.module.css` - Стили обработчика

### 02.07 - Контекст и состояние
- `frontend/src/context/AppContext.tsx` - Глобальный контекст приложения
- `frontend/src/context/AppContext.test.tsx` - Тесты контекста

### 02.08 - Хуки
- `frontend/src/hooks/useAsyncOperation.ts` - Хук для асинхронных операций
- `frontend/src/hooks/useSaveStatus.ts` - Хук статуса сохранения

### 02.09 - Сервисы ✨ НОВАЯ СЕКЦИЯ
- `frontend/src/services/NodeDictionaryService.ts` - ✨ **НОВЫЙ** Сервис для работы со словарем узлов

### 02.10 - Утилиты
- `frontend/src/utils/SchemaValidator.ts` - Валидатор схем (frontend)
- `frontend/src/utils/SchemaValidator.test.ts` - Тесты валидатора
- `frontend/src/utils/SchemaValidator.simple.test.ts` - Простые тесты
- `frontend/src/utils/nodeValidation.ts` - Валидация узлов
- `frontend/src/utils/nodeValidation.test.ts` - Тесты валидации узлов
- `frontend/src/utils/errorMessages.ts` - Сообщения об ошибках
- `frontend/src/utils/errorTranslations.ts` - Переводы ошибок
- `frontend/src/utils/localization.ts` - Система локализации
- `frontend/src/utils/dataConverter.ts` - Конвертер данных

### 02.11 - Типы TypeScript
- `frontend/src/types/flow.ts` - Типы для React Flow
- `frontend/src/types/nodes.ts` - Типы узлов

### 02.11 - Тестирование
- `frontend/src/test/setup.ts` - Настройка тестов
- `frontend/src/components/Editor/Editor.test.tsx` - Тесты редактора

## 📁 03 - Данные (data/)

### 03.01 - Конфигурации ботов (bots/)
- `data/bots/bot_01_main_test_bot.json` - Основной тестовый бот
- `data/bots/bot_test_visual_editor.json` - Бот для тестирования редактора
- `data/bots/bot_ux_demo.json` - Демо бот для UX

### 03.02 - Шаблоны ботов (templates/)
- `data/templates/template_moderation.json` - Шаблон модерации
- `data/templates/template_support.json` - Шаблон поддержки
- `data/templates/template_shop.json` - Шаблон магазина

## 📁 04 - Тестирование (test/)

### 04.01 - Основные тесты
- `test/README.md` - Документация по тестированию
- `test/run-all-tests.js` - Запуск всех тестов
- `test/system-test.js` - Системные тесты
- `test/api-test.js` - Тесты API
- `test/simple-message-test.js` - Тесты сообщений
- `test/message-processing-test.js` - Тесты обработки сообщений
- `test/user-experience-test.js` - Тесты пользовательского опыта
- `test/bot-schema-test.js` - Тесты схем ботов

### 04.02 - Утилиты тестирования
- `test/create-test-bots.js` - Создание тестовых ботов
- `test/cleanup-test-data.js` - Очистка тестовых данных

### 04.03 - Специализированные тесты
- `test/simple-ux-test.js` - Простой тест UX улучшений
- `test/ux-improvements-test.js` - Полный тест критических исправлений UX

### 04.04 - Тесты критических исправлений UX ⭐ ОБНОВЛЕНО
- `test/unified-node-panel-test.js` - Тест унифицированной панели узлов
- `test/layout-restructure-test.js` - Тест реструктуризации layout
- `test/property-modal-test.js` - Тест модального окна свойств
- `test/modal-integration-test.js` - Тест интеграции модального окна
- `test/token-validator-test.js` - Полные тесты валидации токенов
- `test/simple-token-validator-test.js` - Упрощенные тесты валидации токенов
- `test/start-node-token-test.js` - Тест расширенного StartNode с токенами ⭐ НОВОЕ

### 04.04 - Тесты модулей редактора ✅ **ЗАВЕРШЕНО**
- `test/button-layout-test.js` - Тест системы расположения кнопок
- `test/bidirectional-edge-test.js` - Тест двунаправленных стрелок
- `test/color-zones-test.js` - Тест цветных зон
- `test/color-zones-integration-test.js` - Тест интеграции цветных зон
- `test/edge-types-test.js` - Тест типов стрелок
- `test/edge-labels-test.js` - Тест меток стрелок
- `test/unified-renderer-test.js` - Тест единого рендерера
- `test/simple-unified-renderer-test.js` - Простой тест рендерера
- `test/module-integration-test.js` - Тест интеграции всех модулей

### 04.05 - Тесты производительности ✅ **НОВОЕ**
- `test/performance-test.js` - Тест производительности на больших схемах
- `test/module-manager-test.js` - Тест центрального менеджера модулей
- `test/module-status-panel-test.js` - Тест панели статуса модулей
- `test/integrated-editor-test.js` - Тест интегрированного редактора
- `test/canvas-logger-test.js` - Тест системы логирования
- `test/multi-node-test.js` - Тест оптимизированных мульти-узлов
- `test/node-registry-test.js` - Тест реестра узлов
- `test/drag-drop-test.js` - Тест drag&drop функциональности
- `test/comprehensive-modules-test.js` - Комплексный тест всех модулей
- `test/run-module-tests.js` - Запуск всех тестов модулей

### 04.06 - Тесты интеграции и совместимости ✅ **НОВОЕ**
- `test/data-adapter-test.js` - Полный тест DataAdapter сервиса
- `test/simple-data-adapter-test.js` - Быстрый тест основной функциональности
- `test/backward-compatibility-test.js` - Тест обратной совместимости
- `test/data-repair-test.js` - Тест исправления поврежденных данных
- `test/data-handlers-test.js` - **НОВЫЙ** Тест обработчиков данных IntegratedEditor

### 04.07 - Тесты интеграции ExecutionEngine с экспортом ✨ **НОВАЯ СЕКЦИЯ**
- `test/execution-engine-export-integration-test.js` - ✨ **НОВЫЙ** Базовый тест интеграции ExecutionEngine
- `test/enhanced-export-execution-engine-integration-test.js` - ✨ **НОВЫЙ** Полный тест системы экспорта
- `test/debug-node-dictionary-keys.js` - ✨ **НОВЫЙ** Отладочный скрипт для NodeDictionary

### 04.08 - Тесты интеграции словаря узлов ✨ **ПРЕДЫДУЩАЯ СЕКЦИЯ**
- `test/node-dictionary-service-test.js` - ✨ **НОВЫЙ** Тесты NodeDictionaryService
- `test/node-dictionary-integration-test.js` - ✨ **НОВЫЙ** Тесты интеграции с UnifiedNodePanel
- `test/node-dictionary-api-test.js` - ✨ **НОВЫЙ** Тесты API endpoints словаря
- `test/run-node-dictionary-tests.js` - ✨ **НОВЫЙ** Общий раннер тестов интеграции

### 04.09 - Тесты упрощения интерфейса редактора ✅ **ЗАВЕРШЕНО**
- `test/simplified-editor-test.js` - ✅ **ЗАВЕРШЕН** Комплексный тест SimplifiedEditor компонента
  - ✅ Проверка существования всех файлов компонента (3/3 файла)
  - ✅ Валидация архитектуры и отсутствия зависимостей от ModuleStatusPanel
  - ✅ Тестирование интеграции всех модулей (BidirectionalEdge, ColorZones, MultiNode)
  - ✅ Проверка соответствия требованиям спецификации (3/3 требования)
  - ✅ Статистика файлов и готовность к использованию (100% успешность)
- `test/simplified-unified-node-panel-test.js` - ✅ **ЗАВЕРШЕН** Тест упрощенной UnifiedNodePanel
  - ✅ Проверка удаления поля поиска и кнопки сворачивания
  - ✅ Валидация сокращения категорий с 7 до 4
  - ✅ Тестирование сохранения функциональности drag & drop
  - ✅ Проверка упрощения CSS стилей
  - ✅ Соответствие требованиям упрощения интерфейса (100% успешность)
- `test/node-context-menu-test.js` - ✅ **НОВЫЙ** Тест интеграции контекстного меню для узлов
  - ✅ Проверка создания всех файлов NodeContextMenu (3/3 файла)
  - ✅ Валидация функциональности (цветовые зоны, действия с узлами)
  - ✅ Тестирование интеграции в SimplifiedEditor (6/6 проверок)
  - ✅ Проверка соответствия требованиям спецификации (4/4 требования)
  - ✅ Комплексная проверка (24/24 тестов, 100% успешность)

## 📁 05 - Публичные файлы (public/)

### 05.01 - Статические файлы
- `public/dist/index.html` - Скомпилированный HTML
- `public/test-canvas.html` - Тестовая страница канваса
- `public/canvas-fix.css` - Исправления стилей канваса

## 📁 06 - Документация (docs/)

### 06.01 - Модульная документация
- `docs/README.md` - Главный индекс документации
- `docs/PROJECT_PROGRESS_REPORT.md` - Отчет о прогрессе
- `docs/PROJECT_FILE_INDEX.md` - Этот файл (индекс всех файлов)

### 06.02 - Модули документации
- `docs/01-backend/README.md` - Backend документация
- `docs/02-frontend/README.md` - Frontend документация
- `docs/03-runtime/README.md` - Runtime документация
- `docs/04-data/README.md` - Data документация
- `docs/05-api/README.md` - API документация
- `docs/06-deployment/README.md` - Deployment документация
- `docs/99-reference/README.md` - Справочные материалы
- `docs/99-reference/01-documentation-guide.md` - Руководство по документации
- `docs/99-reference/02-user-guide-simplified-editor.md` - Руководство пользователя упрощенного редактора
- `docs/99-reference/03-migration-guide-simplified-editor.md` - Migration guide для разработчиков
- `docs/99-reference/03-troubleshooting.md` - Устранение неполадок
- `docs/99-reference/04-ux-analysis.md` - UX анализ
- `docs/99-reference/05-testing-guide.md` - Руководство по тестированию
- `docs/99-reference/06-user-guide-improved-nodes.md` - ✨ **НОВЫЙ** Руководство пользователя по улучшенным узлам

### 06.03 - Детальная документация компонентов
- `docs/02-frontend/02-visual-editor/04-multi-node-system.md` - Система мульти-узлов
- `docs/02-frontend/02-visual-editor/05-module-integration.md` - Интеграция модулей редактора
- `docs/02-frontend/02-visual-editor/06-performance-optimization.md` - Оптимизация производительности и отладка
- `docs/02-frontend/02-visual-editor/07-data-adapter.md` - Адаптер данных для совместимости
- `docs/02-frontend/02-visual-editor/07-final-integration.md` - Финальная интеграция редактора
- `docs/02-frontend/02-visual-editor/08-token-management.md` - Система управления токенами ⭐ НОВОЕ
- `docs/02-frontend/02-visual-editor/10-node-dictionary-integration.md` - Интеграция словаря узлов
- `docs/02-frontend/02-visual-editor/13-node-data-adapter.md` - ✨ **НОВЫЙ** Адаптер данных узлов (NodeDataAdapter)

### 06.04 - Документация UI компонентов ⭐ НОВОЕ
- `docs/02-frontend/03-ui-components/property-modal.md` - PropertyModal - модальное окно свойств
- `docs/02-frontend/03-ui-components/color-zones.md` - ColorZones - система цветных зон
- `docs/02-frontend/03-ui-components/bidirectional-edge.md` - BidirectionalEdge - двунаправленные связи
- `docs/COMPONENT_DOCUMENTATION_AUDIT.md` - Аудит документации компонентов

### 06.05 - Интеграция старой документации

#### ✅ Полностью интегрировано:
- ~~`docs/UX_ANALYSIS_AND_IMPROVEMENTS.md`~~ → **✅ `docs/99-reference/04-ux-analysis.md`**
- ~~`docs/TESTING_GUIDE.md`~~ → **✅ `docs/99-reference/05-testing-guide.md`**
- ~~`docs/SCHEMA_TROUBLESHOOTING.md`~~ → **✅ `docs/99-reference/03-troubleshooting.md`**
- ~~`docs/BOT_SCHEMA_UX_ANALYSIS.md`~~ → **✅ `docs/04-data/02-schema-analysis.md`**

#### 🗑️ Удалено как устаревшее:
- ~~`docs/MODULAR_EDITOR_PROGRESS.md`~~ → **❌ Удален** (информация устарела)
- ~~`docs/FINAL_CLEANUP_COMPLETE.md`~~ → **❌ Удален** (исторический документ)
- ~~`docs/BOT_SCHEMA_IMPROVEMENT_REPORT.md`~~ → **❌ Удален** (отчет о конкретном боте)

#### 📋 Новые документы:
- **✅ `DOCUMENTATION_GUIDELINES.md`** - Руководство по ведению документации
- **✅ `docs/DOCUMENTATION_AUDIT_REPORT.md`** - Отчет об аудите документации

> **Статус интеграции:** ✅ **100% завершено** - все документы интегрированы или удалены, противоречия устранены

## 📁 07 - Спецификации разработки (.kiro/specs/)

### 07.01 - Активные спеки
- `.kiro/specs/modular-visual-editor/` - Модульный визуальный редактор
  - `requirements.md` - Требования
  - `design.md` - Дизайн
  - `tasks.md` - Задачи (60% выполнено)
- `.kiro/specs/editor-ux-critical-fixes/` - Критические исправления UX
  - `requirements.md` - Требования
  - `design.md` - Дизайн  
  - `tasks.md` - Задачи (40% выполнено)
- `.kiro/specs/bot-constructor/` - Конструктор ботов
  - `requirements.md` - Требования
  - `design.md` - Дизайн
  - `tasks.md` - Задачи (95% выполнено)

### 07.02 - Завершенные спеки
- `.kiro/specs/editor-ux-improvements/` - Улучшения UX редактора
- `.kiro/specs/legacy-cleanup/` - Очистка устаревшего кода
- `.kiro/specs/visual-editor-improvements/` - Улучшения визуального редактора
- `.kiro/specs/project-revision/` - Ревизия проекта
- `.kiro/specs/editor-architecture-clarity/` - Ясность архитектуры редактора

### 07.03 - Настройки Kiro
- `.kiro/settings/mcp.json` - Конфигурация MCP

## 📁 08 - Конфигурационные файлы

### 08.01 - Основные конфигурации
- `.gitignore` - Игнорируемые Git файлы
- `SYSTEM_REQUIREMENTS.md` - Системные требования
- `API_REFERENCE.md` - Справочник API
- `ARCHITECTURE.md` - Архитектура проекта

### 08.02 - Инструкции и руководства
- `RESTART_INSTRUCTIONS.md` - Инструкции по перезапуску
- `BUILD_PROCESS.md` - Процесс сборки
- `DEVELOPMENT_GUIDE.md` - Руководство разработчика
- `PROJECT_STATUS.md` - Статус проекта

### 08.03 - Служебные файлы
- `CHECK_BEFORE_CHANGES.md` - Чек-лист перед изменениями
- `EDITOR_SAFETY_RULES.md` - Правила безопасности редактора
- `ACTIVE_EDITOR.md` - Активный редактор
- `BACKUP_BEFORE_CLEANUP.md` - Бэкап перед очисткой
- `CLEANUP_LIST.md` - Список для очистки
- `CLEANUP_COMPLETED.md` - Завершенная очистка

### 08.04 - Архив отчетов ✅ **ОБНОВЛЕНО 09.08.2025**

**📁 Все завершенные отчеты перемещены в:** `reports/completed/2025-08/`

**Архивированные отчеты (41 файл):**
- ✅ 26 отчетов `*_COMPLETED.md` - завершенные задачи и модули
- ✅ 8 финальных отчетов - интеграции и статусы  
- ✅ 7 планов и временных документов - выполненные планы работ

**Причина архивирования:** Сокращение хаоса в корне проекта, улучшение навигации

**Доступ к архиву:** Все отчеты сохранены в `reports/completed/2025-08/` для исторических целей

## 📊 Статистика файлов

- **Общее количество файлов:** ~150+
- **TypeScript файлы:** ~45
- **JavaScript файлы:** ~35
- **CSS/SCSS файлы:** ~20
- **Markdown файлы:** ~25
- **JSON файлы:** ~15
- **Тестовые файлы:** ~10

## 🔄 Принципы индексации

### Уровни индексации:

1. **Файловый уровень** (`@fileindex XX.XX.XX`)
   - Каждый файл имеет уникальный индекс
   - Отражает положение в модульной структуре

2. **Компонентный уровень** (`@index XX.XX.XX.XX`)
   - Классы, функции, компоненты
   - Методы и свойства объектов

3. **Документационный уровень** (`XX.XX.XX.XX`)
   - Разделы документации
   - Подразделы и пункты

### Правила индексации:

1. **Числовая индексация:** 01-, 02-, 03- для упорядочивания
2. **Модульность:** каждый модуль имеет свою документацию
3. **Иерархичность:** от общего к частному (до 6 уровней)
4. **Связность:** индекс отражает реальную структуру проекта
5. **Актуальность:** обновляется при изменениях в коде
6. **Перекрестные ссылки:** `@see` для связи документации и кода

### Примеры индексации:

```javascript
/**
 * @fileindex 01.03.01
 * @module BotRuntime
 */

/**
 * @index 01.03.01.02.01
 * @method loadAllBots
 */
async loadAllBots() { ... }
```

```typescript
/**
 * @fileindex 02.03.01.01
 * @component MultiNode
 */

/**
 * @index 02.03.01.01.03
 * @method handleToggleExpand
 */
const handleToggleExpand = useCallback(() => { ... }, []);
```

## 🔧 Последние исправления (09.01.2025)

### Детальный отчет об исправленных ошибках:

#### 🔴 TypeScript ошибки и их решения:

**1. `frontend/src/hooks/useCanvasLogger.ts`**
- **Ошибка:** `Module '"../components/Editor/CanvasLogger/types"' has no exported member 'CanvasLogEntry'`
- **Решение:** Исправлен импорт типа `CanvasLogEntry` из правильного модуля
- **Код:** Изменен импорт с `../components/Editor/CanvasLogger/types` на корректный путь

**2. `frontend/src/components/Editor/MultiNode/OptimizedMultiNode.tsx`**
- **Ошибка:** `Property 'onNodeClick' does not exist on type 'OptimizedMultiNodeProps'`
- **Решение:** Добавлено свойство `onNodeClick` в интерфейс `OptimizedMultiNodeProps`
- **Код:** `onNodeClick?: (nodeId: string) => void;`

**3. `frontend/src/components/Editor/CustomEdges/BidirectionalEdge.tsx`**
- **Ошибка:** `Property 'data' does not exist on type 'EdgeProps<any>'`
- **Решение:** Добавлен правильный тип для props с поддержкой `data`
- **Код:** Использован тип `EdgeProps<{ label?: string }>`

**4. `frontend/src/utils/edgeTypeDetector.ts`**
- **Ошибка:** `Parameter 'sourceNode' implicitly has an 'any' type`
- **Решение:** Добавлены явные типы для всех параметров функций
- **Код:** `sourceNode: Node, targetNode: Node, edges: Edge[]`

**5. `frontend/src/components/Editor/CanvasLogger/CanvasLogger.ts`**
- **Ошибка:** `Property 'logCanvasAction' does not exist on type 'CanvasLogger'`
- **Решение:** Добавлены недостающие методы в класс `CanvasLogger`
- **Код:** Реализованы методы `logCanvasAction`, `logNodeAction`, `logEdgeAction`

#### 🎨 CSS ошибки и их решения:

**1. `frontend/src/components/Editor/PropertyModal/PropertyModal.module.css`**
- **Ошибка:** `CssSyntaxError: Unexpected }` на строке 513
- **Решение:** Исправлена структура CSS, добавлена недостающая закрывающая скобка для `.encryptedBadge`
- **Проблема:** Незакрытый CSS блок нарушал синтаксис всего файла

**2. `frontend/src/components/Editor/ButtonEditor/ButtonEditor.module.css`**
- **Ошибка:** `CssSyntaxError: Unexpected /` на строке 328
- **Решение:** Удален лишний символ `/` после `background: #4b5563;`
- **Проблема:** Некорректный символ в CSS правиле

### 📊 Статистика исправлений:
- **Всего файлов исправлено:** 7
- **TypeScript ошибок:** 5
- **CSS ошибок:** 2
- **Время на исправления:** ~45 минут
- **Методология:** Пошаговая диагностика и точечные исправления

### 🛠️ Инструменты использованные для диагностики:
- `tsc --noEmit` - проверка TypeScript без сборки
- `npm run build` - полная сборка с Vite
- Анализ логов ошибок компиляции
- Просмотр исходного кода для понимания контекста

### ✅ Результат:
- **Сборка проекта:** ✅ Успешно завершена
- **TypeScript компиляция:** ✅ Без ошибок (код выхода 0)
- **Vite сборка:** ✅ За 13.99 секунд
- **Модулей собрано:** ✅ 345 модулей
- **Размер бандла:** ~632 kB (сжатый: ~196 kB)
- **Статус проекта:** ✅ Готов к развертыванию и продакшену

---

## Новые задачи по улучшению интерфейса (10.01.2025)

### 🎯 Приоритетные задачи интерфейса

#### Критичные исправления:
1. **Удаление лишних элементов:**
   - Панель под хендлером (неясное назначение)
   - Минимап на канвасе (не нужен)
   - Дублирование в главном меню

2. **Фильтрация узлов:**
   - Раскрывающиеся категории (Триггеры, Действия, Условия)
   - Скролл внутри категорий
   - Отказ от поисковой строки и избранного

3. **Drag & Drop узлов:**
   - Перетаскивание из панели на канвас
   - Интуитивное размещение

4. **Автосохранение:**
   - Каждую минуту
   - Индикатор статуса

5. **Синхронизация схемы с кодом:**
   - Исправление несоответствия визуального представления
   - Проверка корректности отображения узлов

#### Важные улучшения:
1. **Анализ изменений меню после пересборки**
2. **Упрощение визуальной иерархии**

### 📋 Статус выполнения:
- **Планирование:** ✅ Завершено
- **Анализ проблем:** ✅ Завершено  
- **Техническое решение:** ⏳ В ожидании
- **Реализация:** ⏳ Не начато

---

**Последнее обновление:** 10.01.2025  
**Обновил:** Kiro AI Assistant  
**Версия индекса:** 1.2
### 
Обновления 10.08.2025 - Адаптер схем ботов

#### Новые файлы:
- `frontend/src/utils/BotSchemaAdapter.ts` - адаптер для преобразования JSON ботов в ReactFlow формат
- `test/bot-schema-adapter-test.js` - тест адаптера схем ботов (частично создан)

#### Обновленные файлы:
- `frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx` - интеграция адаптера
- `.kiro/specs/visual-editor-fixes/requirements.md` - добавлены требования 6 и 7
- `.kiro/specs/visual-editor-fixes/design.md` - добавлены разделы русификации и визуального завершения
- `.kiro/specs/visual-editor-fixes/tasks.md` - добавлены задачи 6 и 7
- `docs/PROJECT_PROGRESS_REPORT.md` - обновлен статус проекта

#### Новые требования:
- **Требование 6:** Русификация модулей редактора (ModuleStatusPanel, ошибки, tooltips, кнопки)
- **Требование 7:** Визуальное завершение интерфейса (границы канваса, завершение панелей, footer)

#### Новые задачи:
- **Задача 6:** Русификация модулей редактора
- **Задача 7:** Визуальное завершение интерфейса
- **Задача 8:** Комплексное тестирование (обновлена)