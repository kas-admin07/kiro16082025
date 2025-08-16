# Список файлов для удаления

## 🗑️ БОТЫ (удалить все кроме 3-х)

### ✅ ОСТАВИТЬ:
- `bot_01_main_test_bot.json` - основной рабочий бот
- `bot_test_visual_editor.json` - для тестирования редактора  
- `bot_ux_demo.json` - демо версия

### ❌ УДАЛИТЬ (47 файлов):
**UUID боты (автогенерированные):**
- bot_04b4720e-749f-4200-a1ef-abbd06d91733.json
- bot_0556c07e-271e-44f4-8a01-af5116d27050.json
- bot_0810924e-b6b5-47de-96a6-c521f0bf7500.json
- bot_16a60b93-27e3-4aa4-95ac-4652d444c27a.json
- bot_231b5b3b-ad72-4634-a145-f40257379564.json
- bot_2aa596a7-053e-4659-b450-3ba43c5bd32d.json
- bot_46feb045-d06d-4ce2-8b2a-9e1b99a45934.json
- bot_50aa548b-1115-4b8d-a6f4-0df727aa4e09.json
- bot_51c95ba3-2472-402d-8d8d-06e8a10789d1.json
- bot_55ab2a4e-970a-4691-8a89-d859d322ae5f.json
- bot_56e67f67-539b-4ff7-902c-91162151e6a4.json
- bot_65714758-fcd5-4efb-b284-d662f922aad3.json
- bot_6f337a6b-211f-41d0-a454-6206a8c97192.json
- bot_6fd98426-dbd9-4f68-9ce0-9a2a7964094b.json
- bot_7677c45e-468f-4dda-8dc1-a121cfc053e4.json
- bot_7fe4207b-c4f1-4992-9eba-21eb3c9df8fb.json
- bot_88c0d54c-4b72-49da-ac22-9e14b032fe11.json
- bot_a92b39fc-03f5-4469-9e6f-5452cd7bf9fd.json
- bot_ab0b54f4-ca45-4e89-9c73-f61d8d85bf4d.json
- bot_b1966933-bc46-4aeb-85a8-50f5a48f1ed4.json
- bot_b77d4f98-5725-4564-8683-335cbfa516f7.json
- bot_b858d367-1630-40e2-9e16-f42124d79bf9.json
- bot_c0f9da01-1af0-4fc8-a33e-dd8a883119eb.json
- bot_d6258d10-ab74-4999-8cc1-09dbe1b20ab4.json
- bot_d6a9dec8-e398-4fa9-941c-e05118a011f7.json
- bot_d9a98797-7c61-433f-b3d7-609c49945a42.json
- bot_dc0559f5-e9d5-4fb4-8ca9-f9a63da0ce4b.json
- bot_e03c31d0-1d06-4a90-afdf-a2b501c4a216.json
- bot_e3831eb9-466b-4491-98fc-19b872677bd3.json
- bot_eb7a4654-f5c2-4092-bfcb-c54d437ab372.json
- bot_f83af655-8807-4631-9e0d-477fefb9d589.json
- bot_f92cd945-1827-496a-8947-f775073778d4.json
- bot_fef93a14-0df1-4156-8754-bf15460f7d55.json

**Timestamp боты (временные тесты):**
- bot_1752835770549.json
- bot_1752835770611_legacy.json
- bot_1752835947433.json
- bot_1752835947486_legacy.json
- bot_debug-test-bot-1753612153514.json
- bot_debug-test-bot-api.json
- bot_demo-bot-1753601867834.json
- bot_demo-bot-1753601933888.json
- bot_enhanced-export-bot-1753603490821.json
- bot_enhanced-test-bot-1753606386120.json
- bot_enhanced-test-bot-1753606601378.json
- bot_logging-test-bot-1753611064551.json
- bot_multiplatform-test-1753602443501.json
- bot_multiplatform-test-bot.json
- bot_python-enhanced-bot-1753608891410.json
- bot_python-test-1753610276727.json
- bot_simple-test-bot.json

## 🗑️ МОДУЛИ РЕДАКТОРА (неиспользуемые)

### ❌ УДАЛИТЬ:
- `frontend/src/components/Editor/BidirectionalEdge/` - не интегрирован в Editor.tsx
- `frontend/src/components/Editor/CustomEdges/` - пустая папка
- `frontend/src/components/Editor/NodeStatusIndicator/` - пустая папка
- `frontend/src/components/Editor/VirtualizedNodeLibrary/` - пустая папка

### ✅ ОСТАВИТЬ (используются в Editor.tsx):
- NodeLibrary - импортируется
- PropertyPanel - импортируется  
- ValidationPanel - импортируется
- CustomNodes - импортируется
- CanvasLogger - система логирования
- MultiNode - мульти-узлы
- ConnectionPorts - порты
- ValidationFrames - рамки валидации
- FoldableGroups - складные группы
- EdgeTypes - типы стрелок
- EdgeLabels - подписи
- ButtonLayout - расположение кнопок

## 🗑️ ШАБЛОНЫ (оставить 3 базовых)

### ✅ ОСТАВИТЬ:
- template_moderation.json - модерация
- template_support.json - поддержка
- template_shop.json - магазин

### ❌ УДАЛИТЬ:
- template_advanced_shop.json - дублирует shop
- template_analytics_bot.json - специфичный
- template_event.json - редко используется
- template_game.json - редко используется
- template_quiz.json - редко используется
- template_reminder.json - редко используется

## 🗑️ ОТЧЕТЫ И ВРЕМЕННЫЕ ФАЙЛЫ

### ❌ УДАЛИТЬ:
- CLEANUP_REPORT.md
- CRITICAL_ANALYSIS_MODULAR_EDITOR.md
- COLOR_ZONES_SYSTEM_COMPLETE.md
- SEARCH_UX_IMPROVEMENTS_COMPLETE.md
- UNIFIED_NODE_SYSTEM_COMPLETE.md
- SIMPLE_USAGE_SYSTEM_COMPLETE.md
- EDITOR_UX_IMPROVEMENTS_COMPLETE.md
- EDITOR_SCHEMA_LOADING_FIX.md
- FLICKERING_FIX_FINAL.md
- BOT_1_INTERACTIVE_MENU_UPDATE_COMPLETE.md
- INTERACTIVE_MENU_INTEGRATION_COMPLETE.md
- EDITOR_DISPLAY_FIX_COMPLETE.md
- LEGACY_CLEANUP_COMPLETE.md
- DASHBOARD_SIMPLE_FIX.md
- DASHBOARD_FIX_COMPLETE.md
- INTERFACE_SIMPLIFICATION_COMPLETE.md

### ✅ ОСТАВИТЬ:
- README.md - основная документация
- ARCHITECTURE.md - архитектура
- API_REFERENCE.md - справка по API
- BUILD_PROCESS.md - процесс сборки
- docs/ - папка с документацией

## 📊 ИТОГО К УДАЛЕНИЮ:
- **47 ботов** (оставляем 3)
- **4 неиспользуемых модуля** редактора
- **6 лишних шаблонов** (оставляем 3)
- **16 отчетов** и временных файлов

**Общий объем очистки: ~73 файла**