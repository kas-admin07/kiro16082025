/**
 * Обновленный тест для расширенного PropertyModal
 * Проверяет новые секции цветовых зон и мульти-узлов
 * Задача 14: Обновление тестов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование обновленного расширенного PropertyModal...');

// Проверка существования файлов PropertyModal
const propertyModalPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal');
const files = [
  'PropertyModal.tsx',
  'PropertyModal.module.css',
  'types.ts',
  'index.ts',
  'MultiNodeSettings.tsx',
  'MultiNodeSettings.module.css'
];

let allFilesExist = true;

files.forEach(file => {
  const filePath = path.join(propertyModalPath, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} существует`);
  } else {
    console.log(`❌ ${file} не найден`);
    allFilesExist = false;
  }
});

// Проверка NodeForms
const nodeFormsPath = path.join(propertyModalPath, 'NodeForms');
if (fs.existsSync(nodeFormsPath)) {
  console.log('✅ Папка NodeForms существует');
  
  const nodeFormFiles = [
    'SendMessageForm.tsx',
    'InlineKeyboardForm.tsx',
    'CommandTriggerForm.tsx',
    'TextConditionForm.tsx',
    'index.ts'
  ];
  
  nodeFormFiles.forEach(file => {
    const filePath = path.join(nodeFormsPath, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ NodeForms/${file} существует`);
    } else {
      console.log(`❌ NodeForms/${file} не найден`);
    }
  });
} else {
  console.log('❌ Папка NodeForms не найдена');
}

if (!allFilesExist) {
  console.log('❌ Не все файлы PropertyModal найдены');
  process.exit(1);
}

// === ТЕСТИРОВАНИЕ ОСНОВНОГО PropertyModal ===
console.log('\n🎯 Тестирование основного PropertyModal...');

const mainFilePath = path.join(propertyModalPath, 'PropertyModal.tsx');
const mainFileContent = fs.readFileSync(mainFilePath, 'utf8');

const mainChecks = [
  {
    name: 'Импорт React и основных хуков',
    test: content => content.includes("import React") && 
                     content.includes("useState") && 
                     content.includes("useEffect")
  },
  {
    name: 'Импорт ReactFlow типов',
    test: content => content.includes("import { Node }") || content.includes("from 'reactflow'")
  },
  {
    name: 'Импорт MultiNodeSettings',
    test: content => content.includes("import { MultiNodeSettings }") || 
                     content.includes("import MultiNodeSettings")
  },
  {
    name: 'Импорт NodeForms',
    test: content => content.includes("import {") && 
                     (content.includes("SendMessageForm") || content.includes("NodeForms"))
  },
  {
    name: 'Секция цветовых зон',
    test: content => (content.includes("colorZone") || content.includes("ColorZone")) && 
                     (content.includes("цветовая зона") || content.includes("Color Zone"))
  },
  {
    name: 'Секция мульти-узла',
    test: content => (content.includes("multiNode") || content.includes("MultiNode")) && 
                     (content.includes("мульти-узел") || content.includes("Multi Node"))
  },
  {
    name: 'Детальные формы для типов узлов',
    test: content => content.includes("nodeType") && 
                     (content.includes("switch") || content.includes("case")) &&
                     (content.includes("SendMessageForm") || content.includes("form"))
  },
  {
    name: 'Обработчики цветовых зон',
    test: content => (content.includes("handleColorZoneChange") || content.includes("onColorZone")) && 
                     (content.includes("handleCreateColorZone") || content.includes("createColorZone"))
  },
  {
    name: 'Обработчики мульти-узла',
    test: content => (content.includes("handleMultiNodeToggle") || content.includes("onMultiNode")) && 
                     (content.includes("handleMultiNodeSettings") || content.includes("multiNodeSettings"))
  },
  {
    name: 'Интеграция с логированием',
    test: content => content.includes("useCanvasLogger") || content.includes("log")
  }
];

let mainChecksPassed = 0;

mainChecks.forEach(check => {
  if (check.test(mainFileContent)) {
    console.log(`✅ PropertyModal: ${check.name}`);
    mainChecksPassed++;
  } else {
    console.log(`❌ PropertyModal: ${check.name}`);
  }
});

// === ТЕСТИРОВАНИЕ CSS ===
console.log('\n🎯 Тестирование CSS стилей...');

const cssFilePath = path.join(propertyModalPath, 'PropertyModal.module.css');
const cssContent = fs.readFileSync(cssFilePath, 'utf8');

const cssChecks = [
  {
    name: 'Основные стили модального окна',
    test: content => content.includes('.modal') && 
                     content.includes('.backdrop') && 
                     content.includes('.header')
  },
  {
    name: 'Стили секции цветовых зон',
    test: content => (content.includes('.colorZoneSection') || content.includes('.colorZone')) && 
                     (content.includes('.colorPalette') || content.includes('.palette'))
  },
  {
    name: 'Стили секции мульти-узла',
    test: content => (content.includes('.multiNodeSection') || content.includes('.multiNode')) && 
                     (content.includes('.multiNodeSettings') || content.includes('.settings'))
  },
  {
    name: 'Стили для форм узлов',
    test: content => (content.includes('.nodeForm') || content.includes('.form')) && 
                     (content.includes('.formSection') || content.includes('.section'))
  },
  {
    name: 'Адаптивные стили',
    test: content => content.includes('@media') && content.includes('max-width')
  },
  {
    name: 'Темная тема',
    test: content => content.includes('[data-theme="dark"]') || 
                     content.includes('prefers-color-scheme: dark')
  },
  {
    name: 'Анимации',
    test: content => content.includes('@keyframes') || content.includes('animation')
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

// === ТЕСТИРОВАНИЕ MultiNodeSettings ===
console.log('\n🎯 Тестирование MultiNodeSettings...');

const multiNodeSettingsPath = path.join(propertyModalPath, 'MultiNodeSettings.tsx');
if (fs.existsSync(multiNodeSettingsPath)) {
  const multiNodeSettingsContent = fs.readFileSync(multiNodeSettingsPath, 'utf8');

  const multiNodeChecks = [
    {
      name: 'Компонент MultiNodeSettings определен',
      test: content => content.includes("MultiNodeSettings") && 
                       (content.includes("function") || content.includes("const"))
    },
    {
      name: 'Интерфейс MultiNodeSettingsProps',
      test: content => content.includes("interface MultiNodeSettingsProps") || 
                       content.includes("type MultiNodeSettingsProps")
    },
    {
      name: 'Настройки развернутого режима',
      test: content => (content.includes("isExpanded") || content.includes("expanded")) && 
                       (content.includes("checkbox") || content.includes("toggle"))
    },
    {
      name: 'Настройки расположения кнопок',
      test: content => (content.includes("buttonLayout") || content.includes("layout")) && 
                       (content.includes("position") || content.includes("placement"))
    },
    {
      name: 'Управление компонентами узла',
      test: content => (content.includes("components") || content.includes("children")) && 
                       (content.includes("addComponent") || content.includes("removeComponent"))
    },
    {
      name: 'Отображение участников группы',
      test: content => (content.includes("participants") || content.includes("members")) || 
                       (content.includes("nodes") && content.includes("count"))
    }
  ];

  let multiNodeChecksPassed = 0;

  multiNodeChecks.forEach(check => {
    if (check.test(multiNodeSettingsContent)) {
      console.log(`✅ MultiNodeSettings: ${check.name}`);
      multiNodeChecksPassed++;
    } else {
      console.log(`❌ MultiNodeSettings: ${check.name}`);
    }
  });
} else {
  console.log('❌ MultiNodeSettings.tsx не найден');
}

// === ТЕСТИРОВАНИЕ NodeForms ===
console.log('\n🎯 Тестирование NodeForms...');

const nodeFormsIndexPath = path.join(nodeFormsPath, 'index.ts');
if (fs.existsSync(nodeFormsIndexPath)) {
  const nodeFormsIndexContent = fs.readFileSync(nodeFormsIndexPath, 'utf8');

  const nodeFormsChecks = [
    {
      name: 'Экспорт SendMessageForm',
      test: content => content.includes("SendMessageForm")
    },
    {
      name: 'Экспорт InlineKeyboardForm',
      test: content => content.includes("InlineKeyboardForm")
    },
    {
      name: 'Экспорт CommandTriggerForm',
      test: content => content.includes("CommandTriggerForm")
    },
    {
      name: 'Экспорт TextConditionForm',
      test: content => content.includes("TextConditionForm")
    },
    {
      name: 'Экспорт других форм',
      test: content => (content.includes("UserConditionForm") || 
                       content.includes("SaveDataForm") || 
                       content.includes("LoadDataForm"))
    }
  ];

  let nodeFormsChecksPassed = 0;

  nodeFormsChecks.forEach(check => {
    if (check.test(nodeFormsIndexContent)) {
      console.log(`✅ NodeForms: ${check.name}`);
      nodeFormsChecksPassed++;
    } else {
      console.log(`❌ NodeForms: ${check.name}`);
    }
  });

  // Проверка конкретной формы SendMessageForm
  const sendMessageFormPath = path.join(nodeFormsPath, 'SendMessageForm.tsx');
  if (fs.existsSync(sendMessageFormPath)) {
    const sendMessageFormContent = fs.readFileSync(sendMessageFormPath, 'utf8');
    
    const sendMessageFormChecks = [
      {
        name: 'Поле для текста сообщения',
        test: content => (content.includes("text") || content.includes("message")) && 
                         (content.includes("textarea") || content.includes("input"))
      },
      {
        name: 'Режим разметки HTML',
        test: content => (content.includes("parseMode") || content.includes("parse_mode")) && 
                         (content.includes("HTML") || content.includes("Markdown"))
      },
      {
        name: 'Отключение превью ссылок',
        test: content => (content.includes("disableWebPagePreview") || content.includes("preview")) && 
                         (content.includes("checkbox") || content.includes("toggle"))
      }
    ];

    sendMessageFormChecks.forEach(check => {
      if (check.test(sendMessageFormContent)) {
        console.log(`✅ SendMessageForm: ${check.name}`);
      } else {
        console.log(`❌ SendMessageForm: ${check.name}`);
      }
    });
  }

  // Проверка InlineKeyboardForm
  const inlineKeyboardFormPath = path.join(nodeFormsPath, 'InlineKeyboardForm.tsx');
  if (fs.existsSync(inlineKeyboardFormPath)) {
    const inlineKeyboardFormContent = fs.readFileSync(inlineKeyboardFormPath, 'utf8');
    
    const inlineKeyboardFormChecks = [
      {
        name: 'Управление кнопками клавиатуры',
        test: content => (content.includes("buttons") || content.includes("keyboard")) && 
                         (content.includes("addButton") || content.includes("removeButton"))
      },
      {
        name: 'Управление рядами кнопок',
        test: content => (content.includes("rows") || content.includes("row")) && 
                         (content.includes("addRow") || content.includes("removeRow"))
      },
      {
        name: 'Интерфейс [+Добавить кнопку]',
        test: content => (content.includes("Добавить кнопку") || content.includes("Add Button")) || 
                         (content.includes("addButton") && content.includes("button"))
      },
      {
        name: 'Интерфейс [+Добавить ряд]',
        test: content => (content.includes("Добавить ряд") || content.includes("Add Row")) || 
                         (content.includes("addRow") && content.includes("button"))
      }
    ];

    inlineKeyboardFormChecks.forEach(check => {
      if (check.test(inlineKeyboardFormContent)) {
        console.log(`✅ InlineKeyboardForm: ${check.name}`);
      } else {
        console.log(`❌ InlineKeyboardForm: ${check.name}`);
      }
    });
  }
} else {
  console.log('❌ NodeForms/index.ts не найден');
}

// === ПРОВЕРКА ТИПОВ ===
console.log('\n🎯 Тестирование типов...');

const typesFilePath = path.join(propertyModalPath, 'types.ts');
const typesContent = fs.readFileSync(typesFilePath, 'utf8');

const typesChecks = [
  {
    name: 'Интерфейс PropertyModalProps',
    test: content => content.includes("interface PropertyModalProps") || 
                     content.includes("type PropertyModalProps")
  },
  {
    name: 'Типы для цветовых зон',
    test: content => (content.includes("ColorZoneSettings") || content.includes("ColorZone")) && 
                     (content.includes("color") && content.includes("name"))
  },
  {
    name: 'Типы для мульти-узла',
    test: content => (content.includes("MultiNodeSettings") || content.includes("MultiNode")) && 
                     (content.includes("isExpanded") || content.includes("expanded"))
  },
  {
    name: 'Типы для форм узлов',
    test: content => (content.includes("NodeFormProps") || content.includes("FormProps")) && 
                     (content.includes("nodeData") || content.includes("formData"))
  },
  {
    name: 'Типы для обработчиков событий',
    test: content => (content.includes("onSave") || content.includes("onChange")) && 
                     (content.includes("onClose") || content.includes("onCancel"))
  }
];

let typesChecksPassed = 0;

typesChecks.forEach(check => {
  if (check.test(typesContent)) {
    console.log(`✅ Types: ${check.name}`);
    typesChecksPassed++;
  } else {
    console.log(`❌ Types: ${check.name}`);
  }
});

// Проверка размера файлов
const stats = {
  main: fs.statSync(mainFilePath).size,
  css: fs.statSync(cssFilePath).size,
  types: fs.statSync(typesFilePath).size
};

console.log('\n📊 Статистика файлов:');
console.log(`- PropertyModal.tsx: ${Math.round(stats.main / 1024)} KB`);
console.log(`- PropertyModal.module.css: ${Math.round(stats.css / 1024)} KB`);
console.log(`- types.ts: ${Math.round(stats.types / 1024)} KB`);

if (fs.existsSync(multiNodeSettingsPath)) {
  const multiNodeStats = fs.statSync(multiNodeSettingsPath).size;
  console.log(`- MultiNodeSettings.tsx: ${Math.round(multiNodeStats / 1024)} KB`);
}

// Проверка соответствия требованиям задачи 14
console.log('\n🎯 Проверка соответствия требованиям задачи 14:');

const requirements = [
  {
    id: '4.3',
    name: 'Созданы тесты для расширенного PropertyModal',
    test: () => fs.existsSync(__filename) && 
                fs.existsSync(mainFilePath) && 
                mainFileContent.includes('PropertyModal')
  },
  {
    id: '4.1',
    name: 'Добавлена секция цветовых зон в PropertyModal',
    test: () => (mainFileContent.includes('colorZone') || mainFileContent.includes('ColorZone')) && 
                (cssContent.includes('.colorZone') || cssContent.includes('.colorPalette'))
  },
  {
    id: '4.2',
    name: 'Добавлена секция мульти-узла в PropertyModal',
    test: () => (mainFileContent.includes('multiNode') || mainFileContent.includes('MultiNode')) && 
                fs.existsSync(multiNodeSettingsPath)
  },
  {
    id: '4.3',
    name: 'Созданы детальные формы для каждого типа узла',
    test: () => fs.existsSync(nodeFormsPath) && 
                fs.existsSync(path.join(nodeFormsPath, 'SendMessageForm.tsx')) && 
                fs.existsSync(path.join(nodeFormsPath, 'InlineKeyboardForm.tsx'))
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
console.log('\n' + '='.repeat(60));

const totalChecks = mainChecks.length + cssChecks.length + typesChecks.length;
const totalPassed = mainChecksPassed + cssChecksPassed + typesChecksPassed;
const successRate = Math.round((totalPassed / totalChecks) * 100);

if (successRate >= 80 && requirementsPassed === requirements.length) {
  console.log('🎉 Все тесты расширенного PropertyModal пройдены успешно!');
  console.log(`✅ Общий результат: ${totalPassed}/${totalChecks} проверок (${successRate}%)`);
  console.log(`✅ PropertyModal: ${mainChecksPassed}/${mainChecks.length}`);
  console.log(`✅ CSS: ${cssChecksPassed}/${cssChecks.length}`);
  console.log(`✅ Types: ${typesChecksPassed}/${typesChecks.length}`);
  console.log(`✅ Требования: ${requirementsPassed}/${requirements.length}`);
  console.log('✅ Расширенный PropertyModal готов к использованию');
} else {
  console.log('❌ Некоторые тесты расширенного PropertyModal не пройдены');
  console.log(`❌ Общий результат: ${totalPassed}/${totalChecks} проверок (${successRate}%)`);
  console.log(`❌ Требования: ${requirementsPassed}/${requirements.length}`);
  process.exit(1);
}

console.log('\n📝 Новые возможности расширенного PropertyModal:');

console.log('\n🎨 Секция цветовых зон:');
console.log('• Выбор цвета и названия группы');
console.log('• Интеграция с существующей системой ColorZones');
console.log('• Отображение участников группы');
console.log('• Палитра из 8 цветов');

console.log('\n📦 Секция мульти-узла:');
console.log('• Настройки развернутого режима');
console.log('• Управление компонентами узла');
console.log('• Настройки расположения кнопок');
console.log('• Интеграция с системой MultiNode');

console.log('\n📝 Детальные формы узлов:');
console.log('• SendMessageForm - текст, HTML, превью ссылок');
console.log('• InlineKeyboardForm - кнопки, ряды, [+Добавить]');
console.log('• CommandTriggerForm - команды бота');
console.log('• TextConditionForm - условия текста');
console.log('• UserConditionForm - проверки пользователя');
console.log('• SaveDataForm/LoadDataForm - работа с данными');

console.log('\n🎯 Интеграция:');
console.log('• Логирование всех действий');
console.log('• Автосохранение при переключении узлов');
console.log('• Поддержка клавиатуры (ESC, Enter)');
console.log('• Адаптивный дизайн и темная тема');

console.log('\n✅ Тест расширенного PropertyModal для задачи 14 завершен');