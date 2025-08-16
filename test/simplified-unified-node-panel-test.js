/**
 * Тест для упрощенной UnifiedNodePanel
 * Проверяет удаление поиска и кнопки сворачивания, оставление только 4 категорий
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование упрощенной UnifiedNodePanel...');

// Проверка файлов
const unifiedNodePanelPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel');
const files = [
  'UnifiedNodePanel.tsx',
  'UnifiedNodePanel.module.css'
];

let allFilesExist = true;

files.forEach(file => {
  const filePath = path.join(unifiedNodePanelPath, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} существует`);
  } else {
    console.log(`❌ ${file} не найден`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('❌ Не все файлы UnifiedNodePanel найдены');
  process.exit(1);
}

// Проверка содержимого TSX файла
const tsxFilePath = path.join(unifiedNodePanelPath, 'UnifiedNodePanel.tsx');
const tsxContent = fs.readFileSync(tsxFilePath, 'utf8');

// Проверяем ключевые изменения в TSX
const tsxChecks = [
  {
    name: 'Удаление поля поиска',
    test: content => !content.includes('searchQuery') && !content.includes('searchInput')
  },
  {
    name: 'Удаление кнопки сворачивания',
    test: content => !content.includes('isCollapsed') && !content.includes('collapseButton')
  },
  {
    name: 'Использование упрощенных категорий',
    test: content => content.includes('SIMPLIFIED_CATEGORIES') && !content.includes('NODE_CATEGORIES')
  },
  {
    name: 'Только 4 категории',
    test: content => {
      const match = content.match(/SIMPLIFIED_CATEGORIES\s*=\s*\[([\s\S]*?)\]/);
      if (!match) return false;
      const categoriesText = match[1];
      const categoryCount = (categoriesText.match(/{\s*id:/g) || []).length;
      return categoryCount === 4;
    }
  },
  {
    name: 'Сохранение drag & drop функциональности',
    test: content => content.includes('onDragStart') && content.includes('handleNodeDragStart')
  },
  {
    name: 'Упрощенный заголовок без кнопки сворачивания',
    test: content => content.includes('<h3 className={styles.title}>') && !content.includes('collapseButton')
  },
  {
    name: 'Удаление обработчиков поиска',
    test: content => !content.includes('handleSearchChange') && !content.includes('handleClearSearch')
  }
];

let tsxChecksPassed = 0;

tsxChecks.forEach(check => {
  if (check.test(tsxContent)) {
    console.log(`✅ TSX: ${check.name}`);
    tsxChecksPassed++;
  } else {
    console.log(`❌ TSX: ${check.name}`);
  }
});

// Проверка содержимого CSS файла
const cssFilePath = path.join(unifiedNodePanelPath, 'UnifiedNodePanel.module.css');
const cssContent = fs.readFileSync(cssFilePath, 'utf8');

// Проверяем ключевые изменения в CSS
const cssChecks = [
  {
    name: 'Удаление стилей поиска',
    test: content => !content.includes('.searchSection') && !content.includes('.searchInput')
  },
  {
    name: 'Удаление стилей кнопки сворачивания',
    test: content => !content.includes('.collapseButton') && !content.includes('.collapsed')
  },
  {
    name: 'Удаление стилей очистки поиска',
    test: content => !content.includes('.clearButton')
  },
  {
    name: 'Сохранение основных стилей панели',
    test: content => content.includes('.unifiedPanel') && content.includes('.header')
  },
  {
    name: 'Сохранение стилей категорий',
    test: content => content.includes('.categoriesSection') && content.includes('.categoryButton')
  },
  {
    name: 'Сохранение стилей списка узлов',
    test: content => content.includes('.nodesSection') && content.includes('.nodesList')
  }
];

let cssChecksPassed = 0;

cssChecks.forEach(check => {
  if (check.test(cssContent)) {
    console.log(`✅ CSS: ${check.name}`);
    cssChecksPassed++;
  } else {
    console.log(`❌ CSS: ${check.name}`);
  }
});

// Проверка категорий
const categoriesMatch = tsxContent.match(/SIMPLIFIED_CATEGORIES\s*=\s*\[([\s\S]*?)\]/);
if (categoriesMatch) {
  const categoriesText = categoriesMatch[1];
  const expectedCategories = ['triggers', 'actions', 'conditions', 'data'];
  
  console.log('\n📋 Проверка категорий:');
  expectedCategories.forEach(category => {
    if (categoriesText.includes(`id: '${category}'`)) {
      console.log(`✅ Категория "${category}" найдена`);
    } else {
      console.log(`❌ Категория "${category}" не найдена`);
    }
  });
}

// Проверка размера файлов
const stats = {
  tsx: fs.statSync(tsxFilePath).size,
  css: fs.statSync(cssFilePath).size
};

console.log('\n📊 Статистика файлов:');
console.log(`- UnifiedNodePanel.tsx: ${Math.round(stats.tsx / 1024)} KB`);
console.log(`- UnifiedNodePanel.module.css: ${Math.round(stats.css / 1024)} KB`);

// Проверка соответствия требованиям
console.log('\n🎯 Проверка соответствия требованиям:');

const requirements = [
  {
    id: '1.1',
    name: 'Удаление поля поиска из UnifiedNodePanel.tsx',
    test: () => !tsxContent.includes('searchQuery') && !tsxContent.includes('searchInput') && !cssContent.includes('.searchSection')
  },
  {
    id: '1.2',
    name: 'Удаление кнопки сворачивания панели',
    test: () => !tsxContent.includes('isCollapsed') && !tsxContent.includes('collapseButton') && !cssContent.includes('.collapseButton')
  },
  {
    id: '1.3',
    name: 'Оставление только 4 категорий узлов с drag & drop',
    test: () => {
      const match = tsxContent.match(/SIMPLIFIED_CATEGORIES\s*=\s*\[([\s\S]*?)\]/);
      if (!match) return false;
      const categoriesText = match[1];
      const categoryCount = (categoriesText.match(/{\s*id:/g) || []).length;
      return categoryCount === 4 && tsxContent.includes('onDragStart');
    }
  },
  {
    id: '1.4',
    name: 'Обновление стилей для упрощенного интерфейса',
    test: () => !cssContent.includes('.searchSection') && !cssContent.includes('.collapseButton') && cssContent.includes('.unifiedPanel')
  }
];

let requirementsPassed = 0;

requirements.forEach(req => {
  if (req.test()) {
    console.log(`✅ Требование ${req.id}: ${req.name}`);
    requirementsPassed++;
  } else {
    console.log(`❌ Требование ${req.id}: ${req.name}`);
  }
});

// Итоговый результат
console.log('\n' + '='.repeat(50));
const allChecksPassed = tsxChecksPassed === tsxChecks.length && 
                       cssChecksPassed === cssChecks.length && 
                       requirementsPassed === requirements.length;

if (allChecksPassed) {
  console.log('🎉 Все тесты пройдены успешно!');
  console.log(`✅ UnifiedNodePanel упрощена согласно требованиям`);
  console.log(`✅ TSX проверки: ${tsxChecksPassed}/${tsxChecks.length}`);
  console.log(`✅ CSS проверки: ${cssChecksPassed}/${cssChecks.length}`);
  console.log(`✅ Требования: ${requirementsPassed}/${requirements.length}`);
  console.log('✅ Готова к использованию');
} else {
  console.log('❌ Некоторые тесты не пройдены');
  console.log(`❌ TSX проверки: ${tsxChecksPassed}/${tsxChecks.length}`);
  console.log(`❌ CSS проверки: ${cssChecksPassed}/${cssChecks.length}`);
  console.log(`❌ Требования: ${requirementsPassed}/${requirements.length}`);
  process.exit(1);
}

console.log('\n📝 Изменения:');
console.log('✅ Удалено поле поиска и связанные обработчики');
console.log('✅ Удалена кнопка сворачивания панели');
console.log('✅ Сокращено количество категорий с 7 до 4');
console.log('✅ Упрощены стили CSS (удалены неиспользуемые классы)');
console.log('✅ Сохранена функциональность drag & drop');

console.log('\n✅ Задача 2 "Упрощение UnifiedNodePanel" завершена');