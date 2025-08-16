/**
 * Тест для задачи 2.1: Русификация названий узлов
 * 
 * Проверяет:
 * - Замену технических названий на понятные русские
 * - Обновление отображения в CustomNodes компонентах
 * - Сохранение технической совместимости с backend
 * - Корректность русских названий узлов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 2.1: Русификация названий узлов');
console.log('=' .repeat(80));

// Пути к файлам CustomNodes
const customNodesDir = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes');
const nodeFiles = [
  'StartNode.tsx',
  'ActionNode.tsx', 
  'TriggerNode.tsx',
  'ConditionNode.tsx',
  'DataNode.tsx',
  'WebhookNode.tsx',
  'TextConditionNode.tsx',
  'CommandTriggerNode.tsx',
  'InteractiveMenuNode.tsx',
  'MediaActionNode.tsx',
  'SwitchNode.tsx',
  'EntryPointNode.tsx',
  'ScenarioNode.tsx',
  'IntegrationNode.tsx'
];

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

// Словарь ожидаемых русских названий для каждого узла
const expectedRussianNames = {
  'StartNode.tsx': 'Точка запуска',
  'ActionNode.tsx': 'Отправить сообщение',
  'TriggerNode.tsx': 'Команда бота',
  'ConditionNode.tsx': 'Проверка текста',
  'DataNode.tsx': 'Сохранить данные',
  'WebhookNode.tsx': 'Webhook',
  'TextConditionNode.tsx': 'Проверка текста',
  'CommandTriggerNode.tsx': 'Команда бота',
  'InteractiveMenuNode.tsx': 'Интерактивное меню',
  'MediaActionNode.tsx': 'Отправить файл',
  'SwitchNode.tsx': 'Переключатель',
  'EntryPointNode.tsx': 'Точка входа',
  'ScenarioNode.tsx': 'Сценарий',
  'IntegrationNode.tsx': 'HTTP запрос'
};

// Список технических названий, которых не должно быть
const technicalNames = [
  'СТАРТ',
  'Действие',
  'Триггер',
  'Условие',
  'Данные',
  'Медиа',
  'SWITCH',
  'WEBHOOK',
  'Текст',
  'Команда',
  'Интеграция'
];

// Тест 1: Проверка русификации названий в каждом узле
nodeFiles.forEach(nodeFile => {
  runTest(`Русификация названия в ${nodeFile}`, () => {
    const filePath = path.join(customNodesDir, nodeFile);
    
    if (!fs.existsSync(filePath)) {
      throw new Error(`Файл ${nodeFile} не найден`);
    }
    
    const content = fs.readFileSync(filePath, 'utf8');
    const expectedName = expectedRussianNames[nodeFile];
    
    if (!expectedName) {
      throw new Error(`Не определено ожидаемое название для ${nodeFile}`);
    }
    
    if (!content.includes(`nodeTitle">${expectedName}<`)) {
      throw new Error(`Русское название "${expectedName}" не найдено в ${nodeFile}`);
    }
  });
});

// Тест 2: Проверка отсутствия технических названий
runTest('Отсутствие технических названий в узлах', () => {
  let foundTechnicalNames = [];
  
  nodeFiles.forEach(nodeFile => {
    const filePath = path.join(customNodesDir, nodeFile);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      technicalNames.forEach(techName => {
        if (content.includes(`nodeTitle">${techName}<`)) {
          foundTechnicalNames.push(`${techName} в ${nodeFile}`);
        }
      });
    }
  });
  
  if (foundTechnicalNames.length > 0) {
    throw new Error(`Найдены технические названия: ${foundTechnicalNames.join(', ')}`);
  }
});

// Тест 3: Проверка сохранения displayName для совместимости
runTest('Сохранение displayName для технической совместимости', () => {
  nodeFiles.forEach(nodeFile => {
    const filePath = path.join(customNodesDir, nodeFile);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const componentName = nodeFile.replace('.tsx', '');
      
      if (!content.includes(`${componentName}.displayName = '${componentName}';`)) {
        throw new Error(`displayName не найден в ${nodeFile}`);
      }
    }
  });
});

// Тест 4: Проверка сохранения интерфейсов данных
runTest('Сохранение интерфейсов данных узлов', () => {
  nodeFiles.forEach(nodeFile => {
    const filePath = path.join(customNodesDir, nodeFile);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const componentName = nodeFile.replace('.tsx', '');
      const interfaceName = `${componentName}Data`;
      
      if (!content.includes(`interface ${interfaceName}`)) {
        throw new Error(`Интерфейс ${interfaceName} не найден в ${nodeFile}`);
      }
    }
  });
});

// Тест 5: Проверка сохранения Handle компонентов
runTest('Сохранение Handle компонентов для ReactFlow', () => {
  nodeFiles.forEach(nodeFile => {
    const filePath = path.join(customNodesDir, nodeFile);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      if (!content.includes('Handle')) {
        throw new Error(`Handle компоненты не найдены в ${nodeFile}`);
      }
      
      if (!content.includes('Position')) {
        throw new Error(`Position импорт не найден в ${nodeFile}`);
      }
    }
  });
});

// Тест 6: Проверка специфических русских названий
runTest('Проверка специфических русских названий', () => {
  const specificChecks = [
    { file: 'StartNode.tsx', name: 'Точка запуска', description: 'стартовый узел' },
    { file: 'ActionNode.tsx', name: 'Отправить сообщение', description: 'узел отправки' },
    { file: 'ConditionNode.tsx', name: 'Проверка текста', description: 'узел условия' },
    { file: 'SwitchNode.tsx', name: 'Переключатель', description: 'узел маршрутизации' },
    { file: 'MediaActionNode.tsx', name: 'Отправить файл', description: 'узел медиа' },
    { file: 'IntegrationNode.tsx', name: 'HTTP запрос', description: 'узел интеграции' }
  ];
  
  specificChecks.forEach(check => {
    const filePath = path.join(customNodesDir, check.file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      if (!content.includes(check.name)) {
        throw new Error(`Название "${check.name}" не найдено в ${check.file}`);
      }
    }
  });
});

// Тест 7: Проверка сохранения функциональности узлов
runTest('Сохранение функциональности узлов', () => {
  nodeFiles.forEach(nodeFile => {
    const filePath = path.join(customNodesDir, nodeFile);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Проверяем основные элементы React компонента
      if (!content.includes('React.FC<NodeProps<')) {
        throw new Error(`React.FC типизация не найдена в ${nodeFile}`);
      }
      
      if (!content.includes('data, selected')) {
        throw new Error(`Основные пропы не найдены в ${nodeFile}`);
      }
      
      if (!content.includes('styles.customNode')) {
        throw new Error(`Базовые стили не найдены в ${nodeFile}`);
      }
    }
  });
});

// Тест 8: Проверка мемоизации компонентов
runTest('Сохранение React.memo для производительности', () => {
  nodeFiles.forEach(nodeFile => {
    const filePath = path.join(customNodesDir, nodeFile);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      if (!content.includes('React.memo(')) {
        throw new Error(`React.memo не найден в ${nodeFile}`);
      }
    }
  });
});

// Тест 9: Проверка корректности русских названий
runTest('Корректность русских названий (грамматика)', () => {
  const russianNames = Object.values(expectedRussianNames);
  
  russianNames.forEach(name => {
    // Проверяем что название не содержит английских слов
    const englishWords = ['node', 'trigger', 'action', 'condition', 'data', 'switch', 'webhook'];
    const hasEnglish = englishWords.some(word => 
      name.toLowerCase().includes(word.toLowerCase())
    );
    
    if (hasEnglish) {
      throw new Error(`Название "${name}" содержит английские слова`);
    }
    
    // Проверяем что название не в CAPS
    if (name === name.toUpperCase() && name.length > 3) {
      throw new Error(`Название "${name}" в верхнем регистре`);
    }
  });
});

// Тест 10: Проверка использования русских названий в UniversalNode
runTest('Использование русских названий в UniversalNode', () => {
  const universalNodePath = path.join(customNodesDir, 'UniversalNode.tsx');
  
  if (fs.existsSync(universalNodePath)) {
    const content = fs.readFileSync(universalNodePath, 'utf8');
    
    // Проверяем что UniversalNode использует nodeInfo.name из NodeDictionary
    if (!content.includes('nodeInfo.name')) {
      throw new Error('UniversalNode не использует nodeInfo.name для отображения');
    }
    
    // Проверяем что есть fallback на русское название
    if (!content.includes('data.label || \'Узел\'')) {
      throw new Error('Fallback на русское название не найден в UniversalNode');
    }
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 2.1 выполнена корректно.');
  console.log('\n📋 Что было сделано:');
  console.log('   ✅ Заменены технические названия на русские во всех CustomNodes');
  console.log('   ✅ Обновлены заголовки узлов (nodeTitle) на понятные названия');
  console.log('   ✅ Сохранена техническая совместимость с backend');
  console.log('   ✅ Сохранены все интерфейсы данных и функциональность');
  console.log('   ✅ Проверена корректность русских названий');
  
  console.log('\n🔄 Обновленные названия узлов:');
  Object.entries(expectedRussianNames).forEach(([file, name]) => {
    const shortName = file.replace('.tsx', '').replace('Node', '');
    console.log(`   📝 ${shortName}: "${name}"`);
  });
  
  console.log('\n🎨 Преимущества русификации:');
  console.log('   👥 Понятность: Пользователи сразу понимают назначение узла');
  console.log('   🚀 Скорость работы: Не нужно изучать технические термины');
  console.log('   🎯 Интуитивность: Названия соответствуют функциональности');
  console.log('   🌍 Локализация: Полная поддержка русского языка');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Добавьте узлы на канвас');
console.log('   4. Проверьте что все названия на русском языке');
console.log('   5. Убедитесь что функциональность сохранена');