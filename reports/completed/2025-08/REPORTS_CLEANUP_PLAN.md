# План упорядочивания отчетов

**Дата создания:** 09.08.2025  
**Статус:** Активный план  
**Связанные документы:** [reports-control.md](.kiro/steering/reports-control.md)

## Проблема

В корне проекта накопилось **31 отчет о завершении** (`*_COMPLETED.md`), что создает беспорядок и затрудняет навигацию по проекту.

## Цель

Создать упорядоченную структуру хранения отчетов с сохранением истории и улучшением навигации.

## План действий

### Этап 1: Создание структуры архива

```bash
# Создать папки для архива
mkdir reports
mkdir reports/completed
mkdir reports/completed/2025-08
mkdir reports/completed/2025-07
mkdir reports/plans
mkdir reports/temp
```

### Этап 2: Анализ и сортировка отчетов

#### Отчеты для архивирования (старше 30 дней):
- `MODULAR_VISUAL_EDITOR_COMPLETED.md`
- `EDITOR_UX_PROJECT_COMPLETED.md`
- `PERFORMANCE_OPTIMIZATION_COMPLETED.md`
- `MODULE_INTEGRATION_COMPLETED.md`
- `UNIFIED_RENDERER_COMPLETED.md`
- `COLOR_ZONES_COMPLETED.md`
- `BIDIRECTIONAL_EDGE_COMPLETED.md`
- `BUTTON_LAYOUT_COMPLETED.md`
- `EDGE_SYSTEM_COMPLETED.md`
- `PROPERTY_MODAL_COMPLETED.md`
- `UNIFIED_NODE_PANEL_COMPLETED.md`
- `LAYOUT_RESTRUCTURE_COMPLETED.md`
- `MODAL_INTEGRATION_COMPLETED.md`
- `TOKEN_VALIDATOR_COMPLETED.md`
- `START_NODE_TOKEN_INTEGRATION_COMPLETED.md`
- `TASK_7_DATA_SCHEMA_COMPLETED.md`
- `DATA_ADAPTER_COMPLETED.md`
- `DATA_HANDLERS_COMPLETED.md`
- `BACKWARD_COMPATIBILITY_COMPLETED.md`
- `EDITOR_INTEGRATION_COMPLETED.md`
- `EDITOR_CLEANUP_COMPLETED.md`
- `DOCUMENTATION_FIXES_COMPLETED.md`
- `MODULE_TESTS_COMPLETED.md`
- `UX_IMPROVEMENTS_COMPLETED.md`
- `COLOR_ZONES_INTEGRATION_COMPLETED.md`
- `CLEANUP_COMPLETED.md`

#### Отчеты для сохранения в корне (последние/важные):
- `ENHANCED_BOT_EXPORT_COMPLETED.md` - последний крупный проект
- `DOCUMENTATION_SYSTEMATIZATION_COMPLETED.md` - системный отчет
- `FINAL_INTEGRATION_COMPLETED.md` - финальная интеграция
- `DUPLICATE_BUTTONS_FIX_COMPLETED.md` - недавнее исправление
- `MINIMAP_REMOVAL_COMPLETED.md` - недавнее изменение

### Этап 3: Перемещение файлов

```bash
# Переместить старые отчеты в архив
move MODULAR_VISUAL_EDITOR_COMPLETED.md reports/completed/2025-08/
move EDITOR_UX_PROJECT_COMPLETED.md reports/completed/2025-08/
# ... и так далее для всех старых отчетов

# Переместить планы
move EDITOR_CLEANUP_PLAN.md reports/plans/
```

### Этап 4: Обновление документации

1. **Обновить `docs/PROJECT_FILE_INDEX.md`**
   - Добавить новую структуру архива
   - Обновить ссылки на перемещенные отчеты

2. **Обновить `docs/DOCUMENTATION_INDEX.md`**
   - Добавить ссылку на архив отчетов
   - Обновить навигацию

3. **Создать `reports/README.md`**
   - Описание структуры архива
   - Правила размещения отчетов

## Ожидаемые результаты

### До:
- 31 отчет в корне проекта
- Беспорядок в файловой структуре
- Сложность навигации

### После:
- 5 актуальных отчетов в корне
- 26 отчетов в структурированном архиве
- Четкие правила размещения новых отчетов
- Улучшенная навигация по проекту

## Правила для будущих отчетов

### Новые отчеты о завершении:
1. **Создавать в корне** проекта
2. **Через 30 дней** перемещать в `reports/completed/YYYY-MM/`
3. **Обновлять основную документацию** согласно правилам

### Планы и временные документы:
1. **Создавать в корне** для активной работы
2. **После завершения** перемещать в `reports/plans/`
3. **Временные документы** удалять или архивировать

## Следующие шаги

1. ✅ Создать план упорядочивания (этот документ)
2. ⏳ Получить подтверждение на выполнение плана
3. ⏳ Создать структуру архива
4. ⏳ Переместить отчеты согласно плану
5. ⏳ Обновить документацию и индексы
6. ⏳ Создать правила для будущих отчетов

**Время выполнения:** ~30 минут  
**Риски:** Минимальные (только перемещение файлов)  
**Польза:** Значительное улучшение структуры проекта