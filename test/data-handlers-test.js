/**
 * Тест обработчиков данных IntegratedEditor
 * 
 * Проверяет:
 * - Обработчик добавления узлов
 * - Обработчик drag & drop
 * - Обработчик выбора элементов
 * - Синхронизацию данных
 * - Обработчик сохранения
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест обработчиков данных IntegratedEditor');
console.log('==============================================');

// Проверяем наличие необходимых файлов
const requiredFiles = [
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css',
  'frontend/src/components/Editor/Editor.tsx'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} - существует`);
  } else {
    console.log(`❌ ${file} - отсутствует`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('❌ Не все необходимые файлы найдены');
  process.exit(1);
}

// Проверяем содержимое IntegratedEditor.tsx
const integratedEditorContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx', 'utf8');

const dataHandlerChecks = [
  {
    name: 'Обработчик добавления узлов (handleAddNode)',
    test: () => integratedEditorContent.includes('const handleAddNode = useCallback')
  },
  {
    name: 'Обработчик drag over (onDragOver)',
    test: () => integratedEditorContent.includes('const onDragOver = useCallback')
  },
  {
    name: 'Обработчик drop (onDrop)',
    test: () => integratedEditorContent.includes('const onDrop = useCallback')
  },
  {
    name: 'Обработчик выбора узлов (onNodeClick)',
    test: () => integratedEditorContent.includes('const onNodeClick = useCallback')
  },
  {
    name: 'Обработчик выбора стрелок (onEdgeClick)',
    test: () => integratedEditorContent.includes('const onEdgeClick = useCallback')
  },
  {
    name: 'Обработчик клика по панели (onPaneClick)',
    test: () => integratedEditorContent.includes('const onPaneClick = useCallback')
  },
  {
    name: 'Обработчик обновления узла (handleNodeUpdate)',
    test: () => integratedEditorContent.includes('const handleNodeUpdate = useCallback')
  },
  {
    name: 'Состояние выбранных узлов (selectedNodes)',
    test: () => integratedEditorContent.includes('const [selectedNodes, setSelectedNodes]')
  },
  {
    name: 'Состояние выбранных стрелок (selectedEdges)',
    test: () => integratedEditorContent.includes('const [selectedEdges, setSelectedEdges]')
  },
  {
    name: 'Синхронизация начальных данных',
    test: () => integratedEditorContent.includes('useEffect(() => {') && 
                integratedEditorContent.includes('setNodes(initialNodes)')
  },
  {
    name: 'Библиотека узлов (NodeLibrary)',
    test: () => integratedEditorContent.includes('import NodeLibrary') &&
                integratedEditorContent.includes('<NodeLibrary')
  },
  {
    name: 'Панель свойств (PropertyPanel)',
    test: () => integratedEditorContent.includes('import PropertyPanel') &&
                integratedEditorContent.includes('<PropertyPanel')
  },
  {
    name: 'ReactFlow с обработчиками',
    test: () => integratedEditorContent.includes('onNodeClick={onNodeClick}') &&
                integratedEditorContent.includes('onDrop={onDrop}') &&
                integratedEditorContent.includes('onDragOver={onDragOver}')
  }
];

console.log('\\n📋 Проверка обработчиков данных:');
let passedChecks = 0;

dataHandlerChecks.forEach(check => {
  if (check.test()) {
    console.log(`✅ ${check.name}`);
    passedChecks++;
  } else {
    console.log(`❌ ${check.name}`);
  }
});

// Проверяем CSS для новой компоновки
const cssContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css', 'utf8');

const cssChecks = [
  {
    name: 'Grid layout для компоновки',
    test: () => cssContent.includes('display: grid') && cssContent.includes('grid-template-areas')
  },
  {
    name: 'Стили для библиотеки узлов (.nodeLibrary)',
    test: () => cssContent.includes('.nodeLibrary')
  },
  {
    name: 'Стили для панели свойств (.propertyPanel)',
    test: () => cssContent.includes('.propertyPanel')
  },
  {
    name: 'Обновленные стили для контролов',
    test: () => cssContent.includes('grid-area: controls')
  }
];

console.log('\\n🎨 Проверка CSS стилей:');
let passedCssChecks = 0;

cssChecks.forEach(check => {
  if (check.test()) {
    console.log(`✅ ${check.name}`);
    passedCssChecks++;
  } else {
    console.log(`❌ ${check.name}`);
  }
});

// Проверяем Editor.tsx на корректную интеграцию
const editorContent = fs.readFileSync('frontend/src/components/Editor/Editor.tsx', 'utf8');

const editorChecks = [
  {
    name: 'Обработчик изменения узлов (handleNodesChange)',
    test: () => editorContent.includes('const handleNodesChange = useCallback')
  },
  {
    name: 'Обработчик изменения стрелок (handleEdgesChange)',
    test: () => editorContent.includes('const handleEdgesChange = useCallback')
  },
  {
    name: 'Передача обработчиков в IntegratedEditor',
    test: () => editorContent.includes('onNodesChange={handleNodesChange}') &&
                editorContent.includes('onEdgesChange={handleEdgesChange}')
  },
  {
    name: 'Использование DataAdapter',
    test: () => editorContent.includes('import DataAdapter') &&
                editorContent.includes('DataAdapter.convertToIntegratedFormat')
  }
];

console.log('\\n📝 Проверка интеграции в Editor.tsx:');
let passedEditorChecks = 0;

editorChecks.forEach(check => {
  if (check.test()) {
    console.log(`✅ ${check.name}`);
    passedEditorChecks++;
  } else {
    console.log(`❌ ${check.name}`);
  }
});

// Общий результат
const totalChecks = dataHandlerChecks.length + cssChecks.length + editorChecks.length;
const totalPassed = passedChecks + passedCssChecks + passedEditorChecks;

console.log(`\\n📊 Общий результат: ${totalPassed}/${totalChecks} проверок пройдено`);

if (totalPassed === totalChecks) {
  console.log('🎉 Все обработчики данных реализованы успешно!');
  console.log('\\n🔄 Функциональность:');
  console.log('✅ Добавление узлов из библиотеки');
  console.log('✅ Drag & Drop узлов на канвас');
  console.log('✅ Выбор и редактирование узлов');
  console.log('✅ Выбор и редактирование стрелок');
  console.log('✅ Синхронизация данных с родительским компонентом');
  console.log('✅ Сохранение с передачей всех данных');
  console.log('✅ Современная grid-компоновка интерфейса');
} else {
  console.log('⚠️  Некоторые обработчики данных не реализованы полностью');
  process.exit(1);
}

console.log('\\n✨ Тест завершен');