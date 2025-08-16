---
inclusion: always
---

# Защита видимости узлов в редакторе

## Основные правила

### ❌ ЗАПРЕЩЕНО:
- Использовать `display: none` для узлов без крайней необходимости
- Устанавливать `opacity: 0` для скрытия узлов
- Использовать `visibility: hidden` на основных компонентах узлов
- Изменять z-index узлов без понимания последствий
- Применять transform, который может вывести узлы за пределы видимости

### ✅ ОБЯЗАТЕЛЬНО:
- Всегда тестировать видимость узлов после изменений CSS
- Использовать принудительные стили `!important` для критических свойств видимости
- Проверять сборку фронтенда после изменений в компонентах узлов
- Сохранять отладочные стили для экстренных случаев

## Критические CSS свойства

### Базовые стили узлов должны включать:
```css
.improvedNode {
  /* ПРИНУДИТЕЛЬНАЯ ВИДИМОСТЬ - КРИТИЧНО */
  opacity: 1 !important;
  visibility: visible !important;
  display: block !important;
  z-index: 10 !important;
  
  /* Предотвращение скрытия */
  width: auto !important;
  height: auto !important;
  transform: none !important;
  
  /* Базовые стили */
  background: #ffffff !important;
  border: 2px solid #e5e7eb !important;
  position: relative;
}
```

### Inline стили для гарантии:
```tsx
<div 
  className={getNodeClass}
  style={{
    opacity: 1,
    visibility: 'visible',
    display: 'block',
    position: 'relative',
    zIndex: 10,
    background: '#ffffff',
    border: '2px solid #e5e7eb'
  }}
>
```

## Процедура проверки после изменений

### 1. Локальная проверка:
- Запустить dev сервер
- Открыть редактор
- Проверить видимость всех типов узлов
- Проверить hover эффекты

### 2. Проверка сборки:
- Собрать фронтенд: `npm run build`
- Запустить production версию
- Повторить проверку видимости

### 3. Отладочная информация:
- Проверить консоль на сообщения "ImprovedNode рендерится"
- Убедиться что узлы создаются с правильными данными
- Проверить отсутствие ошибок JavaScript

## Экстренное восстановление

### Если узлы снова стали невидимы:

1. **Немедленно применить принудительные стили:**
```css
.improvedNode {
  opacity: 1 !important;
  visibility: visible !important;
  display: block !important;
  z-index: 999 !important;
  background: red !important; /* Для отладки */
}
```

2. **Добавить отладочные inline стили в компонент**

3. **Пересобрать фронтенд**

4. **Найти и устранить первопричину**

## Мониторинг

### Автоматические проверки:
- Добавить тесты на видимость узлов
- Проверять CSS на опасные свойства
- Мониторить консоль на ошибки рендера

### Ручные проверки:
- После каждого изменения CSS узлов
- После изменений в компонентах узлов
- После обновления зависимостей ReactFlow

## История проблем

### 16.08.2025 - Узлы стали невидимы после сборки
**Причина:** Неизвестна, возможно конфликт CSS стилей
**Решение:** Принудительные стили `!important` и inline стили
**Предотвращение:** Данный документ и защитные стили

## Связанные файлы

- `frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx`
- `frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css`
- `frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx`