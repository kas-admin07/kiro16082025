# PropertyModal - Модальное окно свойств узлов

*Статус: ✅ Активно используется*
*Заменил: PropertyPanel (удален в 2024)*

## 📋 Описание

PropertyModal - модальное окно для редактирования свойств узлов в визуальном редакторе. Заменило боковую панель PropertyPanel для улучшения UX и экономии места на экране.

## 🎯 Основная функциональность

### Типы полей
- **text** - текстовые поля
- **textarea** - многострочный текст
- **select** - выпадающий список
- **checkbox** - флажки
- **number** - числовые поля
- **token** - поля токенов с валидацией

### Интеграция с системами
- **TokenValidator** - валидация токенов мессенджеров
- **useTokenValidator** - React hook для валидации
- **PropertyModal** - бесшовная интеграция с существующими полями

## 🔧 API компонента

### Props
```typescript
interface PropertyModalProps {
  isOpen: boolean;                    // Состояние открытия модального окна
  nodeId: string | null;              // ID редактируемого узла
  node: Node | null;                  // Объект узла
  onClose: () => void;                // Обработчик закрытия
  onSave: (nodeId: string, data: any) => void;  // Обработчик сохранения
  onNodeUpdate: (nodeId: string, updates: any) => void; // Обновление узла
}
```

### Методы
- `handleSave()` - сохранение изменений
- `handleClose()` - закрытие модального окна
- `validateField()` - валидация полей
- `resetForm()` - сброс формы

## 💡 Примеры использования

### Базовое использование
```typescript
import PropertyModal from './PropertyModal';

function Editor() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);

  return (
    <>
      {/* Редактор */}
      <ReactFlow />
      
      {/* Модальное окно свойств */}
      <PropertyModal
        isOpen={isModalOpen}
        nodeId={selectedNode?.id || null}
        node={selectedNode}
        onClose={() => setIsModalOpen(false)}
        onSave={handlePropertySave}
        onNodeUpdate={handleNodeUpdate}
      />
    </>
  );
}
```

### Работа с токенами
```typescript
// Поле токена с автоматической валидацией
<TokenField
  platform="telegram"
  value={tokenValue}
  onChange={setTokenValue}
  onValidation={handleTokenValidation}
  showBotInfo={true}
/>
```

### Обработка сохранения
```typescript
const handlePropertySave = (nodeId: string, data: any) => {
  // Обновление узла в состоянии
  setNodes(nodes => 
    nodes.map(node => 
      node.id === nodeId 
        ? { ...node, data: { ...node.data, ...data } }
        : node
    )
  );
  
  // Закрытие модального окна
  setIsModalOpen(false);
};
```

## 🎨 Стилизация

### CSS классы
```css
.propertyModal - Основной контейнер модального окна
.modalOverlay - Затемненный фон
.modalContent - Содержимое модального окна
.modalHeader - Заголовок с кнопкой закрытия
.modalBody - Тело модального окна с полями
.modalFooter - Подвал с кнопками действий
.fieldGroup - Группа полей
.fieldLabel - Метка поля
.fieldInput - Поле ввода
.tokenField - Специальное поле токена
.validationIcon - Иконка статуса валидации
.saveButton - Кнопка сохранения
.cancelButton - Кнопка отмены
```

### Анимации
- Плавное появление/исчезновение модального окна
- Анимация валидации полей
- Спиннер загрузки при валидации токенов

## 🔗 Интеграция с другими компонентами

### IntegratedEditor
```typescript
// Использование в интегрированном редакторе
<PropertyModal
  isOpen={isPropertyModalOpen}
  nodeId={selectedNodeForModal?.id || null}
  node={selectedNodeForModal}
  onClose={handlePropertyModalClose}
  onSave={handlePropertyModalSave}
  onNodeUpdate={handleNodeUpdate}
/>
```

### TokenValidator
```typescript
// Автоматическая валидация токенов
const { validateToken, isValidating, validationResult } = useTokenValidator();

// Использование в PropertyModal
<TokenField
  validator={validateToken}
  isValidating={isValidating}
  validationResult={validationResult}
/>
```

## 📊 Преимущества над PropertyPanel

### UX улучшения
- **Больше места** - не занимает постоянно место на экране
- **Фокус** - пользователь сосредоточен на редактировании
- **Мобильность** - лучше работает на мобильных устройствах
- **Контекст** - модальное окно четко связано с выбранным узлом

### Технические преимущества
- **Производительность** - рендерится только при необходимости
- **Память** - не держит состояние постоянно
- **Гибкость** - легче кастомизировать под разные типы узлов
- **Тестирование** - проще изолированное тестирование

## 🧪 Тестирование

### Unit тесты
```typescript
describe('PropertyModal', () => {
  test('открывается при isOpen=true', () => {
    render(<PropertyModal isOpen={true} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('вызывает onSave при сохранении', () => {
    const onSave = jest.fn();
    render(<PropertyModal isOpen={true} onSave={onSave} />);
    
    fireEvent.click(screen.getByText('Сохранить'));
    expect(onSave).toHaveBeenCalled();
  });
});
```

### E2E тесты
```typescript
test('редактирование свойств узла', async () => {
  // Выбор узла
  await page.click('[data-testid="node-start"]');
  
  // Открытие модального окна
  await page.click('[data-testid="edit-properties"]');
  
  // Редактирование поля
  await page.fill('[data-testid="node-title"]', 'Новый заголовок');
  
  // Сохранение
  await page.click('[data-testid="save-button"]');
  
  // Проверка изменений
  expect(await page.textContent('[data-testid="node-start"] .title'))
    .toBe('Новый заголовок');
});
```

## 🔧 Конфигурация

### Настройка полей
```typescript
const fieldConfig = {
  title: {
    type: 'text',
    label: 'Заголовок',
    required: true,
    maxLength: 100
  },
  description: {
    type: 'textarea',
    label: 'Описание',
    rows: 3
  },
  token: {
    type: 'token',
    label: 'Токен бота',
    platform: 'telegram',
    validation: true
  }
};
```

### Кастомизация стилей
```css
/* Переопределение стилей */
.propertyModal {
  --modal-width: 600px;
  --modal-max-height: 80vh;
  --primary-color: #3b82f6;
  --border-radius: 8px;
}
```

## 📝 Миграция с PropertyPanel

### Что изменилось
1. **Расположение** - из боковой панели в модальное окно
2. **Активация** - по клику на узел вместо автоматического отображения
3. **API** - новые props для управления состоянием
4. **Стили** - новая система стилизации

### Руководство по миграции
```typescript
// Старый код (PropertyPanel)
<PropertyPanel
  selectedNode={selectedNode}
  onNodeUpdate={handleNodeUpdate}
/>

// Новый код (PropertyModal)
<PropertyModal
  isOpen={isModalOpen}
  nodeId={selectedNode?.id || null}
  node={selectedNode}
  onClose={() => setIsModalOpen(false)}
  onSave={handlePropertySave}
  onNodeUpdate={handleNodeUpdate}
/>
```

## 🚀 Планы развития

### Ближайшие улучшения
- Поддержка групповых операций
- Расширенная валидация полей
- Автосохранение изменений
- Горячие клавиши

### Долгосрочные планы
- Кастомные типы полей
- Плагинная архитектура
- Интеграция с внешними сервисами
- Продвинутая аналитика использования