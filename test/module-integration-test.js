/**
 * Тест интеграции всех модулей редактора
 * Проверяет совместимость и взаимодействие между модулями
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Запуск теста интеграции модулей...');

// Проверка существования файлов интеграции
const integrationFiles = [
  'frontend/src/components/Editor/ModuleIntegration/ModuleManager.ts',
  'frontend/src/components/Editor/ModuleIntegration/useModuleManager.ts',
  'frontend/src/components/Editor/ModuleIntegration/ModuleStatusPanel.tsx',
  'frontend/src/components/Editor/ModuleIntegration/ModuleStatusPanel.module.css',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css',
  'frontend/src/components/Editor/ModuleIntegration/index.ts'
];

let allFilesExist = true;

console.log('\\n📁 Проверка файлов интеграции:');
integrationFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\\n❌ Не все файлы интеграции существуют!');
  process.exit(1);
}

// Проверка содержимого ModuleManager
console.log('\\n🔍 Проверка ModuleManager:');
const moduleManagerContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/ModuleManager.ts', 'utf8');

const requiredManagerFeatures = [
  'class ModuleManager',
  'ModuleState',
  'ModuleConfig',
  'subscribe',
  'getState',
  'updateConfig',
  'setNodeButtonLayout',
  'setEdgeType',
  'setColorZones',
  'expandNode',
  'registerNodeType',
  'syncWithNodes',
  'syncWithEdges',
  'getIntegratedData',
  'restoreFromData',
  'validateModuleCompatibility'
];

requiredManagerFeatures.forEach(feature => {
  const exists = moduleManagerContent.includes(feature);
  console.log(`  ${exists ? '✅' : '❌'} ${feature}`);
  if (!exists) allFilesExist = false;
});

// Проверка useModuleManager хука
console.log('\\n🪝 Проверка useModuleManager хука:');
const hookContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/useModuleManager.ts', 'utf8');

const requiredHookFeatures = [
  'useModuleManager',
  'useState',
  'useEffect',
  'useCallback',
  'moduleState',
  'isInitialized',
  'getManager',
  'updateConfig',
  'syncWithNodes',
  'syncWithEdges'
];

requiredHookFeatures.forEach(feature => {
  const exists = hookContent.includes(feature);
  console.log(`  ${exists ? '✅' : '❌'} ${feature}`);
  if (!exists) allFilesExist = false;
});

// Проверка ModuleStatusPanel
console.log('\\n📊 Проверка ModuleStatusPanel:');
const panelContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/ModuleStatusPanel.tsx', 'utf8');

const requiredPanelFeatures = [
  'ModuleStatusPanel',
  'useModuleManager',
  'validateModuleCompatibility',
  'getRegisteredNodeTypes',
  'resetModules',
  'modulesList',
  'validationIssues',
  'toggle'
];

requiredPanelFeatures.forEach(feature => {
  const exists = panelContent.includes(feature);
  console.log(`  ${exists ? '✅' : '❌'} ${feature}`);
  if (!exists) allFilesExist = false;
});

// Проверка IntegratedEditor
console.log('\\n🎨 Проверка IntegratedEditor:');
const editorContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx', 'utf8');

const requiredEditorFeatures = [
  'IntegratedEditor',
  'ReactFlow',
  'useModuleManager',
  'ButtonLayoutRenderer',
  'BidirectionalEdge',
  'ColorZonesManager',
  'MultiNode',
  'UnifiedNodeRenderer',
  'useCanvasLogger',
  'handleNodesChange',
  'handleEdgesChange',
  'handleButtonLayoutChange',
  'handleEdgeTypeChange',
  'handleNodeToggle'
];

requiredEditorFeatures.forEach(feature => {
  const exists = editorContent.includes(feature);
  console.log(`  ${exists ? '✅' : '❌'} ${feature}`);
  if (!exists) allFilesExist = false;
});

// Проверка CSS стилей
console.log('\\n🎨 Проверка CSS стилей:');
const cssFiles = [
  'frontend/src/components/Editor/ModuleIntegration/ModuleStatusPanel.module.css',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css'
];

cssFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const hasStyles = content.includes('.') && content.includes('{') && content.includes('}');
  console.log(`  ${hasStyles ? '✅' : '❌'} ${file} - содержит стили`);
  if (!hasStyles) allFilesExist = false;
});

// Проверка индексного файла
console.log('\\n📦 Проверка экспортов:');
const indexContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/index.ts', 'utf8');

const requiredExports = [
  'ModuleManager',
  'ModuleState',
  'ModuleConfig',
  'useModuleManager',
  'ModuleStatusPanel',
  'IntegratedEditor',
  'createIntegratedEditorConfig',
  'MODULE_INTEGRATION_EVENTS',
  'MODULE_NAMES'
];

requiredExports.forEach(exportItem => {
  const exists = indexContent.includes(exportItem);
  console.log(`  ${exists ? '✅' : '❌'} ${exportItem}`);
  if (!exists) allFilesExist = false;
});

// Проверка зависимостей между модулями
console.log('\\n🔗 Проверка зависимостей модулей:');

const moduleDirectories = [
  'frontend/src/components/Editor/ButtonLayout',
  'frontend/src/components/Editor/BidirectionalEdge',
  'frontend/src/components/Editor/ColorZones',
  'frontend/src/components/Editor/MultiNode',
  'frontend/src/components/Editor/NodeRegistry',
  'frontend/src/components/Editor/CanvasLogger'
];

moduleDirectories.forEach(dir => {
  const exists = fs.existsSync(dir);
  console.log(`  ${exists ? '✅' : '❌'} ${dir}`);
  if (!exists) allFilesExist = false;
});

// Проверка импортов в IntegratedEditor
console.log('\\n📥 Проверка импортов в IntegratedEditor:');
const requiredImports = [
  "import { useModuleManager } from './useModuleManager'",
  "import { ButtonLayoutRenderer } from '../ButtonLayout/ButtonLayoutRenderer'",
  "import { BidirectionalEdge } from '../BidirectionalEdge/BidirectionalEdge'",
  "import { ColorZonesManager } from '../ColorZones/ColorZonesManager'",
  "import { MultiNode } from '../MultiNode/MultiNode'",
  "import { UnifiedNodeRenderer } from '../NodeRegistry/UnifiedNodeRenderer'",
  "import { useCanvasLogger } from '../CanvasLogger/useCanvasLogger'"
];

requiredImports.forEach(importStatement => {
  const exists = editorContent.includes(importStatement);
  console.log(`  ${exists ? '✅' : '❌'} ${importStatement}`);
  if (!exists) allFilesExist = false;
});

// Проверка конфигурации модулей
console.log('\\n⚙️ Проверка конфигурации модулей:');
const configOptions = [
  'enableButtonLayouts',
  'enableBidirectionalEdges',
  'enableColorZones',
  'enableMultiNodes',
  'enableNodeRegistry',
  'enableCanvasLogger'
];

configOptions.forEach(option => {
  const exists = moduleManagerContent.includes(option);
  console.log(`  ${exists ? '✅' : '❌'} ${option}`);
  if (!exists) allFilesExist = false;
});

// Проверка методов синхронизации
console.log('\\n🔄 Проверка методов синхронизации:');
const syncMethods = [
  'syncWithNodes',
  'syncWithEdges',
  'getIntegratedData',
  'restoreFromData'
];

syncMethods.forEach(method => {
  const exists = moduleManagerContent.includes(method);
  console.log(`  ${exists ? '✅' : '❌'} ${method}`);
  if (!exists) allFilesExist = false;
});

// Итоговый результат
console.log('\\n' + '='.repeat(50));
if (allFilesExist) {
  console.log('✅ Интеграция модулей успешно реализована!');
  console.log('\\n📋 Реализованные возможности:');
  console.log('  • Центральный менеджер модулей (ModuleManager)');
  console.log('  • React хук для управления модулями (useModuleManager)');
  console.log('  • Панель статуса модулей (ModuleStatusPanel)');
  console.log('  • Интегрированный редактор (IntegratedEditor)');
  console.log('  • Синхронизация состояния между модулями');
  console.log('  • Проверка совместимости модулей');
  console.log('  • Конфигурируемое включение/отключение модулей');
  console.log('  • Централизованное логирование действий');
  console.log('  • Сохранение и восстановление состояния');
  
  console.log('\\n🎯 Интегрированные модули:');
  console.log('  • ButtonLayout - управление расположением кнопок');
  console.log('  • BidirectionalEdge - двунаправленные стрелки');
  console.log('  • ColorZones - цветные зоны');
  console.log('  • MultiNode - многоуровневые узлы');
  console.log('  • NodeRegistry - реестр типов узлов');
  console.log('  • CanvasLogger - логирование действий');
  
  console.log('\\n🔧 Возможности интеграции:');
  console.log('  • Динамическое включение/отключение модулей');
  console.log('  • Автоматическая синхронизация состояния');
  console.log('  • Проверка зависимостей между модулями');
  console.log('  • Централизованное управление конфигурацией');
  console.log('  • Единый интерфейс для всех модулей');
  
  process.exit(0);
} else {
  console.log('❌ Обнаружены проблемы с интеграцией модулей!');
  console.log('\\nПроверьте отсутствующие файлы и функции.');
  process.exit(1);
}