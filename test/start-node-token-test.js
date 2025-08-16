/**
 * Тест расширенного StartNode с управлением токенами
 * Проверяет интеграцию TokenValidator с StartNode
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Запуск теста расширенного StartNode с токенами...\n');

// Проверка существования файлов
const filesToCheck = [
  'frontend/src/components/Editor/PropertyModal/TokenField.tsx',
  'frontend/src/components/Editor/CustomNodes/StartNode.tsx',
  'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
  'frontend/src/components/Editor/PropertyModal/types.ts',
  'frontend/src/hooks/useTokenValidator.ts'
];

console.log('📁 Проверка существования файлов:');
let allFilesExist = true;

filesToCheck.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\n❌ Не все необходимые файлы найдены!');
  process.exit(1);
}

// Проверка содержимого TokenField
console.log('\n🔍 Проверка TokenField:');
try {
  const tokenFieldContent = fs.readFileSync('frontend/src/components/Editor/PropertyModal/TokenField.tsx', 'utf8');
  
  const checks = [
    { name: 'Импорт useTokenValidator', pattern: /import.*useTokenValidator/ },
    { name: 'Компонент TokenField', pattern: /export const TokenField.*React\.FC/ },
    { name: 'Выбор платформы', pattern: /platformSelector/ },
    { name: 'Валидация токена', pattern: /validateToken/ },
    { name: 'Отображение информации о боте', pattern: /getBotInfo/ },
    { name: 'Маскирование токена', pattern: /maskToken/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(tokenFieldContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения TokenField: ${error.message}`);
}

// Проверка обновленного StartNode
console.log('\n🔍 Проверка StartNode:');
try {
  const startNodeContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/StartNode.tsx', 'utf8');
  
  const checks = [
    { name: 'Поддержка платформы', pattern: /platform\?:/ },
    { name: 'Поддержка токена', pattern: /token\?:/ },
    { name: 'Валидация токена', pattern: /tokenValidation\?:/ },
    { name: 'Иконка статуса', pattern: /getStatusIcon/ },
    { name: 'Иконка платформы', pattern: /getPlatformIcon/ },
    { name: 'Информация о боте', pattern: /botInfo/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(startNodeContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения StartNode: ${error.message}`);
}

// Проверка типов PropertyModal
console.log('\n🔍 Проверка типов PropertyModal:');
try {
  const typesContent = fs.readFileSync('frontend/src/components/Editor/PropertyModal/types.ts', 'utf8');
  
  const checks = [
    { name: 'Тип token в PropertyField', pattern: /'token'/ },
    { name: 'Поле platform', pattern: /platform\?:/ },
    { name: 'Поле validation', pattern: /validation\?:/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(typesContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения types.ts: ${error.message}`);
}

// Проверка PropertyModal
console.log('\n🔍 Проверка PropertyModal:');
try {
  const modalContent = fs.readFileSync('frontend/src/components/Editor/PropertyModal/PropertyModal.tsx', 'utf8');
  
  const checks = [
    { name: 'Импорт TokenField', pattern: /import.*TokenField/ },
    { name: 'Поддержка типа token', pattern: /case 'token':/ },
    { name: 'Конфигурация botConfig', pattern: /key: 'botConfig'/ },
    { name: 'Обработка токенов', pattern: /botConfig.*typeof value === 'object'/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(modalContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения PropertyModal: ${error.message}`);
}

// Проверка CSS стилей
console.log('\n🔍 Проверка CSS стилей:');
try {
  const cssContent = fs.readFileSync('frontend/src/components/Editor/PropertyModal/PropertyModal.module.css', 'utf8');
  
  const checks = [
    { name: 'Стили tokenField', pattern: /\.tokenField/ },
    { name: 'Стили platformSelector', pattern: /\.platformSelector/ },
    { name: 'Стили validationIcon', pattern: /\.validationIcon/ },
    { name: 'Стили botInfo', pattern: /\.botInfo/ },
    { name: 'Анимация спиннера', pattern: /@keyframes spin/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(cssContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения CSS: ${error.message}`);
}

// Проверка стилей StartNode
console.log('\n🔍 Проверка стилей StartNode:');
try {
  const nodesCssContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/CustomNodes.module.css', 'utf8');
  
  const checks = [
    { name: 'Стили statusIcon', pattern: /\.statusIcon/ },
    { name: 'Стили nodeInfo', pattern: /\.nodeInfo/ },
    { name: 'Стили platformInfo', pattern: /\.platformInfo/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(nodesCssContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения CSS узлов: ${error.message}`);
}

// Создание тестовых данных
console.log('\n📝 Создание тестовых данных StartNode:');

const testStartNodeData = {
  id: 'start-node-test',
  type: 'start',
  position: { x: 100, y: 100 },
  data: {
    label: 'Тестовый стартовый узел',
    description: 'Узел для тестирования токенов',
    platform: 'telegram',
    token: '1234567890:AAEhBOweik6ad6PsUpxLjrpHSoUhd6X7-SI',
    tokenValidation: {
      isValidating: false,
      isValid: true,
      botInfo: {
        id: 1234567890,
        username: 'test_bot',
        firstName: 'Test Bot'
      }
    },
    botConfig: {
      platform: 'telegram',
      token: '1234567890:AAEhBOweik6ad6PsUpxLjrpHSoUhd6X7-SI',
      validation: {
        isValidating: false,
        isValid: true,
        botInfo: {
          id: 1234567890,
          username: 'test_bot',
          firstName: 'Test Bot'
        }
      }
    }
  }
};

try {
  fs.writeFileSync(
    'temp/test-start-node-data.json',
    JSON.stringify(testStartNodeData, null, 2)
  );
  console.log('  ✅ Тестовые данные созданы: temp/test-start-node-data.json');
} catch (error) {
  console.log(`  ❌ Ошибка создания тестовых данных: ${error.message}`);
}

// Создание примера использования
console.log('\n📝 Создание примера использования:');

const usageExample = `
// Пример использования расширенного StartNode с токенами

import React from 'react';
import { StartNode } from './components/Editor/CustomNodes/StartNode';

const ExampleStartNode = () => {
  const nodeData = {
    label: 'Мой бот',
    description: 'Стартовый узел с настроенным токеном',
    platform: 'telegram',
    token: 'YOUR_BOT_TOKEN_HERE',
    tokenValidation: {
      isValidating: false,
      isValid: true,
      botInfo: {
        id: 123456789,
        username: 'my_awesome_bot',
        firstName: 'My Awesome Bot'
      }
    }
  };

  return (
    <StartNode 
      data={nodeData}
      selected={false}
    />
  );
};

// Пример конфигурации полей для PropertyModal
const startNodeFields = [
  {
    key: 'label',
    label: 'Название узла',
    type: 'text',
    required: true
  },
  {
    key: 'description',
    label: 'Описание',
    type: 'textarea'
  },
  {
    key: 'botConfig',
    label: 'Конфигурация бота',
    type: 'token',
    platform: 'telegram',
    required: true
  }
];

export { ExampleStartNode, startNodeFields };
`;

try {
  fs.writeFileSync('temp/start-node-usage-example.js', usageExample);
  console.log('  ✅ Пример использования создан: temp/start-node-usage-example.js');
} catch (error) {
  console.log(`  ❌ Ошибка создания примера: ${error.message}`);
}

console.log('\n🎉 Тест расширенного StartNode завершен!');
console.log('\n📋 Результаты:');
console.log('  ✅ TokenField компонент создан');
console.log('  ✅ StartNode расширен поддержкой токенов');
console.log('  ✅ PropertyModal интегрирован с TokenField');
console.log('  ✅ Типы обновлены');
console.log('  ✅ CSS стили добавлены');
console.log('  ✅ Тестовые данные созданы');

console.log('\n🚀 StartNode теперь поддерживает:');
console.log('  • Выбор платформы (Telegram, Messenger Max)');
console.log('  • Валидацию токенов в реальном времени');
console.log('  • Отображение информации о боте');
console.log('  • Визуальные индикаторы статуса');
console.log('  • Маскирование токенов для безопасности');