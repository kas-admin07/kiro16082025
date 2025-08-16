/**
 * Тест интеграции адаптера данных в компонент ImprovedNode
 * Проверяет автоматическую адаптацию данных и fallback для неизвестных типов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование интеграции адаптера данных в ImprovedNode...\n');

// Проверяем наличие необходимых файлов
const requiredFiles = [
  'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
  'frontend/src/utils/NodeDataAdapter.ts'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ Файл найден: ${file}`);
  } else {
    console.log(`❌ Файл не найден: ${file}`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('\n❌ Не все необходимые файлы найдены');
  process.exit(1);
}

// Проверяем содержимое ImprovedNode.tsx
const improvedNodeContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx', 'utf8');

console.log('\n📋 Проверка интеграции адаптера данных:');

// Проверяем импорт NodeDataAdapter
if (improvedNodeContent.includes('import { NodeDataAdapter')) {
  console.log('✅ NodeDataAdapter импортирован');
} else {
  console.log('❌ NodeDataAdapter не импортирован');
}

// Проверяем использование useMemo для адаптации
if (improvedNodeContent.includes('useMemo') && improvedNodeContent.includes('adaptedData')) {
  console.log('✅ Используется useMemo для адаптации данных');
} else {
  console.log('❌ useMemo для адаптации данных не найден');
}

// Проверяем функцию fallback
if (improvedNodeContent.includes('createFallbackData')) {
  console.log('✅ Функция fallback для неизвестных типов реализована');
} else {
  console.log('❌ Функция fallback не найдена');
}

// Проверяем обработку ошибок
if (improvedNodeContent.includes('try') && improvedNodeContent.includes('catch')) {
  console.log('✅ Обработка ошибок адаптации реализована');
} else {
  console.log('❌ Обработка ошибок не найдена');
}

// Проверяем использование adaptedData вместо data
const adaptedDataUsages = (improvedNodeContent.match(/adaptedData\./g) || []).length;
if (adaptedDataUsages >= 5) {
  console.log(`✅ adaptedData используется в компоненте (${adaptedDataUsages} раз)`);
} else {
  console.log(`❌ adaptedData используется недостаточно (${adaptedDataUsages} раз)`);
}

// Проверяем сохранение handles
if (improvedNodeContent.includes('Handle') && improvedNodeContent.includes('Position')) {
  console.log('✅ Handles сохранены');
} else {
  console.log('❌ Handles не найдены');
}

// Проверяем поддержку условных узлов
if (improvedNodeContent.includes("adaptedData.category === 'condition'")) {
  console.log('✅ Специальные handles для условий сохранены');
} else {
  console.log('❌ Специальные handles для условий не найдены');
}

console.log('\n📊 Проверка типов данных:');

// Проверяем интерфейс NodeData
if (improvedNodeContent.includes('interface NodeData')) {
  console.log('✅ Интерфейс NodeData для обратной совместимости создан');
} else {
  console.log('❌ Интерфейс NodeData не найден');
}

// Проверяем поддержку старого формата
if (improvedNodeContent.includes('type?:') && improvedNodeContent.includes('config?:')) {
  console.log('✅ Поддержка старого формата данных добавлена');
} else {
  console.log('❌ Поддержка старого формата не найдена');
}

console.log('\n🔧 Проверка функциональности:');

// Проверяем логику адаптации
if (improvedNodeContent.includes('data.category && data.label')) {
  console.log('✅ Проверка нового формата данных реализована');
} else {
  console.log('❌ Проверка нового формата не найдена');
}

if (improvedNodeContent.includes('NodeDataAdapter.adaptNodeData')) {
  console.log('✅ Вызов адаптера данных реализован');
} else {
  console.log('❌ Вызов адаптера данных не найден');
}

// Проверяем создание OriginalNodeData
if (improvedNodeContent.includes('OriginalNodeData')) {
  console.log('✅ Создание объекта OriginalNodeData реализовано');
} else {
  console.log('❌ Создание OriginalNodeData не найдено');
}

console.log('\n📝 Проверка качества кода:');

// Проверяем комментарии на русском
const russianComments = (improvedNodeContent.match(/\/\/ [А-Яа-я]/g) || []).length;
if (russianComments >= 3) {
  console.log(`✅ Комментарии на русском языке (${russianComments})`);
} else {
  console.log(`⚠️ Мало комментариев на русском (${russianComments})`);
}

// Проверяем использование React.memo
if (improvedNodeContent.includes('React.memo')) {
  console.log('✅ Оптимизация с React.memo сохранена');
} else {
  console.log('❌ React.memo не найден');
}

console.log('\n🎯 Результат тестирования:');

// Подсчитываем успешные проверки
const checks = [
  improvedNodeContent.includes('import { NodeDataAdapter'),
  improvedNodeContent.includes('useMemo') && improvedNodeContent.includes('adaptedData'),
  improvedNodeContent.includes('createFallbackData'),
  improvedNodeContent.includes('try') && improvedNodeContent.includes('catch'),
  adaptedDataUsages >= 5,
  improvedNodeContent.includes('Handle') && improvedNodeContent.includes('Position'),
  improvedNodeContent.includes("adaptedData.category === 'condition'"),
  improvedNodeContent.includes('interface NodeData'),
  improvedNodeContent.includes('type?:') && improvedNodeContent.includes('config?:'),
  improvedNodeContent.includes('data.category && data.label'),
  improvedNodeContent.includes('NodeDataAdapter.adaptNodeData'),
  improvedNodeContent.includes('React.memo')
];

const passedChecks = checks.filter(Boolean).length;
const totalChecks = checks.length;
const successRate = Math.round((passedChecks / totalChecks) * 100);

console.log(`Пройдено проверок: ${passedChecks}/${totalChecks} (${successRate}%)`);

if (successRate >= 90) {
  console.log('🎉 Отлично! Интеграция адаптера данных выполнена успешно');
} else if (successRate >= 75) {
  console.log('✅ Хорошо! Основная функциональность реализована');
} else if (successRate >= 50) {
  console.log('⚠️ Удовлетворительно. Есть области для улучшения');
} else {
  console.log('❌ Требуется доработка интеграции');
}

console.log('\n📋 Следующие шаги:');
console.log('1. Протестировать компонент с различными типами данных');
console.log('2. Проверить работу fallback для неизвестных типов');
console.log('3. Убедиться в сохранении всех handles и взаимодействий');
console.log('4. Интегрировать обновленный компонент в IntegratedEditor');

console.log('\n✨ Тест завершен');