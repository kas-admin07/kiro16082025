// Скрипт для быстрого исправления неиспользуемых переменных
const fs = require('fs');

const fixes = [
  // edgeTypeDetector.ts
  {
    file: 'frontend/src/components/Editor/BidirectionalEdge/edgeTypeDetector.ts',
    from: '  targetHandle?: string',
    to: '  // targetHandle?: string // Не используется'
  },
  
  // useEdgeNavigation.ts
  {
    file: 'frontend/src/components/Editor/BidirectionalEdge/useEdgeNavigation.ts',
    from: '    const { edgeId, direction, sourceId, targetId } = event.detail;',
    to: '    const { /* edgeId, */ direction, sourceId, targetId } = event.detail;'
  },
  
  // InteractiveMenuNode.tsx
  {
    file: 'frontend/src/components/Editor/CustomNodes/InteractiveMenuNode.tsx',
    from: 'import { ButtonLayoutRenderer, ButtonLayoutSelector, ButtonLayoutType } from \'../ButtonLayout\';',
    to: 'import { ButtonLayoutRenderer, /* ButtonLayoutSelector, */ ButtonLayoutType } from \'../ButtonLayout\';'
  },
  
  // OptimizedMultiNode.tsx
  {
    file: 'frontend/src/components/Editor/DebugTools/OptimizedMultiNode.tsx',
    from: '  id',
    to: '  // id // Не используется'
  },
  
  // PerformanceMonitor.tsx
  {
    file: 'frontend/src/components/Editor/DebugTools/PerformanceMonitor.tsx',
    from: '  const renderStartRef = useRef(0);',
    to: '  // const renderStartRef = useRef(0); // Не используется'
  },
  
  // UnifiedNodePanel/NodeItem.tsx
  {
    file: 'frontend/src/components/Editor/UnifiedNodePanel/NodeItem.tsx',
    from: 'import UnifiedNodeRenderer from \'../NodeRegistry/UnifiedNodeRenderer\';',
    to: '// import UnifiedNodeRenderer from \'../NodeRegistry/UnifiedNodeRenderer\'; // Не используется'
  },
  
  // useBotData.ts
  {
    file: 'frontend/src/hooks/useBotData.ts',
    from: '  const { autoMigrate = true, validateTokens = false } = options;',
    to: '  const { autoMigrate = true, /* validateTokens = false */ } = options;'
  },
  
  // TokenValidator.ts
  {
    file: 'frontend/src/utils/TokenValidator.ts',
    from: '    duration: number = this.CACHE_DURATION',
    to: '    // duration: number = this.CACHE_DURATION // Не используется'
  }
];

fixes.forEach(fix => {
  try {
    const content = fs.readFileSync(fix.file, 'utf8');
    if (content.includes(fix.from)) {
      const newContent = content.replace(fix.from, fix.to);
      fs.writeFileSync(fix.file, newContent);
      console.log(`✅ Исправлено: ${fix.file}`);
    } else {
      console.log(`⚠️  Не найдено: ${fix.file} - "${fix.from}"`);
    }
  } catch (error) {
    console.log(`❌ Ошибка: ${fix.file} - ${error.message}`);
  }
});

console.log('Готово!');