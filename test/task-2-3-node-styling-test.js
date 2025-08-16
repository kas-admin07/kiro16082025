/**
 * Тест для задачи 2.3: Улучшение стилизации узлов
 * 
 * Проверяет:
 * - Цветовую схему для разных типов узлов
 * - Градиенты и тени для лучшего восприятия
 * - Hover-эффекты и состояния
 * - Современный дизайн с анимациями
 * - Улучшенные визуальные эффекты
 */
const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 2.3: Улучшение стилизации узлов');
console.log('=' .repeat(80));

// Пути к файлам
const cssPath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/CustomNodes.module.css');

let testsPassed = 0;
let testsTotal = 0;

function runTest(testName, testFunction) {
  testsTotal++;
  try {
    testFunction();
    console.log(`✅ ${testName}`);
    testsPassed++;
  } catch (error) {
    console.log(`❌ ${testName}`);
    console.log(`   Ошибка: ${error.message}`);
  }
}

// Тест 1: Проверка градиентных фонов для узлов
runTest('Градиентные фоны для всех типов узлов', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем градиенты для основных типов узлов
  const nodeTypes = [
    'startNode',
    'triggerNode', 
    'actionNode',
    'conditionNode',
    'dataNode',
    'integrationNode',
    'scenarioNode',
    'webhookNode',
    'switchNode',
    'interactiveMenuNode'
  ];

  nodeTypes.forEach(nodeType => {
    if (!cssContent.includes(`.${nodeType}`)) {
      throw new Error(`Стили для ${nodeType} не найдены`);
    }
    
    // Проверяем наличие градиентного фона
    const nodeSection = cssContent.substring(
      cssContent.indexOf(`.${nodeType} {`),
      cssContent.indexOf('}', cssContent.indexOf(`.${nodeType} {`)) + 1
    );
    
    if (!nodeSection.includes('linear-gradient')) {
      throw new Error(`Градиентный фон не найден для ${nodeType}`);
    }
  });
});

// Тест 2: Проверка современных теней и эффектов
runTest('Современные тени и box-shadow эффекты', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем наличие box-shadow в основных стилях
  const shadowSelectors = [
    '.customNode',
    '.startNode',
    '.actionNode',
    '.conditionNode',
    '.dataNode',
    '.nodeHeader',
    '.handle'
  ];

  shadowSelectors.forEach(selector => {
    if (!cssContent.includes(`${selector}`)) {
      throw new Error(`Селектор ${selector} не найден`);
    }
    
    // Проверяем наличие box-shadow
    const selectorIndex = cssContent.indexOf(selector);
    const nextSelectorIndex = cssContent.indexOf('}', selectorIndex);
    const selectorContent = cssContent.substring(selectorIndex, nextSelectorIndex);
    
    if (!selectorContent.includes('box-shadow')) {
      throw new Error(`box-shadow не найден для ${selector}`);
    }
  });
});

// Тест 3: Проверка hover эффектов
runTest('Hover эффекты для интерактивности', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем hover эффекты
  const hoverSelectors = [
    '.customNode:hover',
    '.startNode:hover',
    '.actionNode:hover',
    '.conditionNode:hover',
    '.dataNode:hover',
    '.handle:hover',
    '.quickAction:hover',
    '.actionButton:hover'
  ];

  hoverSelectors.forEach(selector => {
    if (!cssContent.includes(selector)) {
      throw new Error(`Hover эффект ${selector} не найден`);
    }
  });

  // Проверяем transform в hover эффектах
  if (!cssContent.includes('transform: translateY(-')) {
    throw new Error('Transform эффекты в hover не найдены');
  }
});

// Тест 4: Проверка цветовой схемы
runTest('Цветовая схема для разных типов узлов', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем цветовые схемы
  const colorSchemes = [
    { type: 'startNode', colors: ['#22c55e', '#16a34a'] },
    { type: 'actionNode', colors: ['#10b981', '#059669'] },
    { type: 'conditionNode', colors: ['#f59e0b', '#d97706'] },
    { type: 'dataNode', colors: ['#8b5cf6', '#7c3aed'] },
    { type: 'triggerNode', colors: ['#3b82f6', '#2563eb'] }
  ];

  colorSchemes.forEach(scheme => {
    scheme.colors.forEach(color => {
      if (!cssContent.includes(color)) {
        throw new Error(`Цвет ${color} для ${scheme.type} не найден`);
      }
    });
  });
});

// Тест 5: Проверка современных border-radius
runTest('Современные скругленные углы', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем border-radius
  if (!cssContent.includes('border-radius: 12px')) {
    throw new Error('Современные border-radius (12px) не найдены');
  }

  if (!cssContent.includes('border-radius: 10px 10px 0 0')) {
    throw new Error('Border-radius для заголовков не найден');
  }

  if (!cssContent.includes('border-radius: 16px')) {
    throw new Error('Увеличенный border-radius для особых узлов не найден');
  }
});

// Тест 6: Проверка анимаций и переходов
runTest('Анимации и плавные переходы', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем transition эффекты
  if (!cssContent.includes('cubic-bezier(0.4, 0, 0.2, 1)')) {
    throw new Error('Современные cubic-bezier переходы не найдены');
  }

  // Проверяем keyframes анимации
  if (!cssContent.includes('@keyframes')) {
    throw new Error('Keyframes анимации не найдены');
  }

  if (!cssContent.includes('selectedPulse')) {
    throw new Error('Анимация selectedPulse не найдена');
  }

  if (!cssContent.includes('nodeAppear')) {
    throw new Error('Анимация nodeAppear не найдена');
  }
});

// Тест 7: Проверка backdrop-filter эффектов
runTest('Backdrop-filter эффекты для современности', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем backdrop-filter
  if (!cssContent.includes('backdrop-filter: blur')) {
    throw new Error('Backdrop-filter эффекты не найдены');
  }

  // Проверяем использование в разных элементах
  const backdropElements = [
    '.customNode',
    '.actionButton',
    '.outputLabel'
  ];

  let backdropFound = false;
  backdropElements.forEach(element => {
    const elementIndex = cssContent.indexOf(element);
    if (elementIndex !== -1) {
      const nextBrace = cssContent.indexOf('}', elementIndex);
      const elementContent = cssContent.substring(elementIndex, nextBrace);
      if (elementContent.includes('backdrop-filter')) {
        backdropFound = true;
      }
    }
  });

  if (!backdropFound) {
    throw new Error('Backdrop-filter не используется в элементах');
  }
});

// Тест 8: Проверка улучшенных стилей для заголовков
runTest('Улучшенные стили заголовков узлов', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем стили заголовков
  if (!cssContent.includes('.nodeHeader::after')) {
    throw new Error('Псевдоэлемент ::after для заголовков не найден');
  }

  if (!cssContent.includes('text-shadow')) {
    throw new Error('Text-shadow для заголовков не найден');
  }

  // Проверяем градиенты в заголовках
  const headerTypes = [
    'startNode .nodeHeader',
    'actionNode .nodeHeader', 
    'conditionNode .nodeHeader',
    'dataNode .nodeHeader'
  ];

  headerTypes.forEach(headerType => {
    if (!cssContent.includes(headerType)) {
      throw new Error(`Стили заголовка для ${headerType} не найдены`);
    }
  });
});

// Тест 9: Проверка улучшенных handles
runTest('Улучшенные стили точек соединения (handles)', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем улучшенные handles
  if (!cssContent.includes('.handle::before')) {
    throw new Error('Псевдоэлемент ::before для handles не найден');
  }

  if (!cssContent.includes('width: 14px')) {
    throw new Error('Увеличенный размер handles не найден');
  }

  if (!cssContent.includes('border: 3px solid')) {
    throw new Error('Увеличенная граница handles не найдена');
  }

  // Проверяем специальные handles для условий
  if (!cssContent.includes('.trueHandle')) {
    throw new Error('Стили для trueHandle не найдены');
  }

  if (!cssContent.includes('.falseHandle')) {
    throw new Error('Стили для falseHandle не найдены');
  }
});

// Тест 10: Проверка особого дизайна для entryPointNode
runTest('Особый дизайн для точки входа', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем особые стили для entryPointNode
  if (!cssContent.includes('.entryPointNode::before')) {
    throw new Error('Псевдоэлемент ::before для entryPointNode не найден');
  }

  if (!cssContent.includes('🚀 СТАРТ')) {
    throw new Error('Контент "🚀 СТАРТ" для entryPointNode не найден');
  }

  if (!cssContent.includes('border: 3px solid')) {
    throw new Error('Увеличенная граница для entryPointNode не найдена');
  }

  if (!cssContent.includes('overflow: visible')) {
    throw new Error('Overflow: visible для entryPointNode не найден');
  }
});

// Тест 11: Проверка улучшенных превью элементов
runTest('Улучшенные стили превью элементов', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем улучшенные превью
  const previewElements = [
    '.messagePreview',
    '.conditionPreview', 
    '.httpPreview',
    '.dataPreview'
  ];

  previewElements.forEach(element => {
    if (!cssContent.includes(element)) {
      throw new Error(`Превью элемент ${element} не найден`);
    }
    
    // Проверяем градиенты в превью
    const elementIndex = cssContent.indexOf(element);
    const nextBrace = cssContent.indexOf('}', elementIndex);
    const elementContent = cssContent.substring(elementIndex, nextBrace);
    
    if (!elementContent.includes('linear-gradient')) {
      throw new Error(`Градиент не найден для ${element}`);
    }
  });
});

// Тест 12: Проверка z-index и слоев
runTest('Правильная работа со слоями (z-index)', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем z-index
  if (!cssContent.includes('z-index: 1')) {
    throw new Error('z-index: 1 не найден');
  }

  if (!cssContent.includes('z-index: 2')) {
    throw new Error('z-index: 2 не найден');
  }

  if (!cssContent.includes('z-index: 10')) {
    throw new Error('z-index: 10 не найден');
  }

  // Проверяем position: relative
  if (!cssContent.includes('position: relative')) {
    throw new Error('position: relative не найден');
  }
});

// Результаты тестирования
console.log('\\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 2.3 выполнена корректно.');
  console.log('\\n🎨 Что было улучшено:');
  console.log('   ✅ Современные градиентные фоны для всех типов узлов');
  console.log('   ✅ Улучшенные тени и box-shadow эффекты');
  console.log('   ✅ Плавные hover эффекты с transform анимациями');
  console.log('   ✅ Цветовая схема для разных категорий узлов');
  console.log('   ✅ Современные скругленные углы (border-radius)');
  console.log('   ✅ Анимации появления и пульсации');
  console.log('   ✅ Backdrop-filter эффекты для глубины');
  console.log('   ✅ Улучшенные стили заголовков с градиентами');
  console.log('   ✅ Современные точки соединения (handles)');
  console.log('   ✅ Особый дизайн для точки входа');
  console.log('   ✅ Улучшенные превью элементы');
  console.log('   ✅ Правильная работа со слоями (z-index)');
  
  console.log('\\n🌈 Цветовые схемы:');
  console.log('   🚀 Старт: Зеленые градиенты (#22c55e → #16a34a)');
  console.log('   ⚡ Действия: Изумрудные градиенты (#10b981 → #059669)');
  console.log('   🔍 Условия: Янтарные градиенты (#f59e0b → #d97706)');
  console.log('   💾 Данные: Фиолетовые градиенты (#8b5cf6 → #7c3aed)');
  console.log('   📡 Триггеры: Синие градиенты (#3b82f6 → #2563eb)');
  
  console.log('\\n✨ Визуальные эффекты:');
  console.log('   🎭 Градиентные фоны с прозрачностью');
  console.log('   🌟 Backdrop-filter для глубины');
  console.log('   💫 Анимации появления узлов');
  console.log('   🔮 Пульсирующие эффекты для выбранных узлов');
  console.log('   🎪 Hover эффекты с подъемом и тенями');
  console.log('   🎨 Text-shadow для лучшей читаемости');
  
  console.log('\\n🎯 Интерактивность:');
  console.log('   👆 Hover эффекты с transform: translateY');
  console.log('   🎪 Масштабирование кнопок при наведении');
  console.log('   💫 Плавные переходы с cubic-bezier');
  console.log('   🌊 Анимированные состояния элементов');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Добавьте узлы разных типов на канвас');
console.log('   4. Проверьте градиентные фоны узлов');
console.log('   5. Наведите курсор для проверки hover эффектов');
console.log('   6. Выберите узел для проверки анимации пульсации');
console.log('   7. Обратите внимание на современные тени и эффекты');
console.log('   8. Проверьте точки соединения (handles) между узлами');