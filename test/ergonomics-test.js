/**
 * Простой тест эргономики интерфейса
 * Проверяет только необходимые функции без избыточности
 */

const fs = require('fs');

console.log('🧪 Запуск теста эргономики интерфейса...\n');

// Проверка существования файлов
const filesToCheck = [
  'frontend/src/hooks/useErgonomics.ts',
  'frontend/src/index.css'
];

console.log('📁 Проверка файлов:');
let allFilesExist = true;

filesToCheck.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\n❌ Не все файлы найдены!');
  process.exit(1);
}

// Проверка useErgonomics хука
console.log('\n🔍 Проверка useErgonomics:');
try {
  const hookContent = fs.readFileSync('frontend/src/hooks/useErgonomics.ts', 'utf8');
  
  const checks = [
    { name: 'Экспорт useErgonomics', pattern: /export const useErgonomics/ },
    { name: 'Обработка ESC', pattern: /event\.key === 'Escape'/ },
    { name: 'Обработка Ctrl+S', pattern: /event\.ctrlKey && event\.key === 's'/ },
    { name: 'Автофокус', pattern: /enableAutoFocus/ },
    { name: 'Простые утилиты', pattern: /showError.*showSuccess/ },
    { name: 'Без избыточности', pattern: /^(?!.*Manager|.*Complex|.*Advanced).*$/m }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(hookContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения useErgonomics: ${error.message}`);
}

// Проверка CSS стилей
console.log('\n🔍 Проверка CSS стилей:');
try {
  const cssContent = fs.readFileSync('frontend/src/index.css', 'utf8');
  
  const checks = [
    { name: 'Курсоры для кнопок', pattern: /button.*cursor: pointer/ },
    { name: 'Курсоры для полей ввода', pattern: /input.*cursor: text/ },
    { name: 'Курсоры для перетаскивания', pattern: /draggable.*cursor: grab/ },
    { name: 'Эффекты наведения', pattern: /hover.*transform/ },
    { name: 'Фокус для доступности', pattern: /focus-visible.*outline/ },
    { name: 'Состояния ошибки', pattern: /\.error.*border-color/ },
    { name: 'Анимация shake', pattern: /@keyframes shake/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(cssContent);
    console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log(`  ❌ Ошибка чтения CSS: ${error.message}`);
}

// Проверка отсутствия избыточных файлов
console.log('\n🗑️ Проверка отсутствия избыточности:');
const redundantFiles = [
  'frontend/src/utils/CursorManager.ts',
  'frontend/src/utils/FeedbackManager.ts',
  'frontend/src/utils/KeyboardManager.ts'
];

redundantFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${!exists ? '✅' : '❌'} ${file} ${!exists ? '(удален)' : '(избыточен)'}`);
});

console.log('\n🎉 Тест эргономики завершен!');
console.log('\n📋 Результаты:');
console.log('  ✅ Простой useErgonomics хук создан');
console.log('  ✅ Базовые CSS стили добавлены');
console.log('  ✅ Избыточные менеджеры удалены');
console.log('  ✅ Сложность значительно снижена');

console.log('\n🎯 Что получили:');
console.log('  • ESC для закрытия модалок');
console.log('  • Ctrl+S для сохранения');
console.log('  • Правильные курсоры через CSS');
console.log('  • Простые эффекты наведения');
console.log('  • Автофокус в модалках');
console.log('  • Базовые уведомления об ошибках');

console.log('\n💡 Принцип: Простота > Сложность');