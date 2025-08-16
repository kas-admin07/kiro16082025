/**
 * Комплексный тест загрузки и отображения существующих ботов
 * Проверяет корректность работы с реальными данными ботов
 * 
 * Требования: 1.1, 4.3, 4.4
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Комплексный тест загрузки и отображения ботов');
console.log('================================================');

// Функция поиска всех файлов ботов
function findBotFiles() {
  const botFiles = [];
  const botDirectory = 'data/bots';
  
  if (!fs.existsSync(botDirectory)) {
    console.log(`❌ Директория ${botDirectory} не найдена`);
    return botFiles;
  }
  
  const files = fs.readdirSync(botDirectory);
  files.forEach(file => {
    if (file.endsWith('.json')) {
      const filePath = path.join(botDirectory, file);
      botFiles.push({
        name: file,
        path: filePath,
        fullPath: path.resolve(filePath)
      });
    }
  });
  
  console.log(`📁 Найдено ${botFiles.length} файлов ботов в ${botDirectory}`);
  return botFiles;
}

// Функция анализа структуры бота
function analyzeBotStructure(botData, fileName) {
  const analysis = {
    fileName: fileName,
    isValid: false,
    hasConfiguration: false,
    hasNodes: false,
    hasConnections: false,
    nodeCount: 0,
    connectionCount: 0,
    nodeTypes: [],
    uniqueNodeTypes: [],
    errors: [],
    warnings: []
  };
  
  try {
    // Проверяем основную структуру
    if (!botData || typeof botData !== 'object') {
      analysis.errors.push('Файл не содержит валидный JSON объект');
      return analysis;
    }
    
    // Проверяем наличие конфигурации
    if (botData.configuration) {
      analysis.hasConfiguration = true;
      
      // Проверяем узлы
      if (botData.configuration.nodes && Array.isArray(botData.configuration.nodes)) {
        analysis.hasNodes = true;
        analysis.nodeCount = botData.configuration.nodes.length;
        
        // Анализируем типы узлов
        botData.configuration.nodes.forEach((node, index) => {
          if (!node.type) {
            analysis.warnings.push(`Узел ${index} (${node.id || 'без ID'}) не имеет типа`);
          } else {
            analysis.nodeTypes.push(node.type);
          }
          
          if (!node.id) {
            analysis.warnings.push(`Узел ${index} не имеет ID`);
          }
          
          if (!node.config) {
            analysis.warnings.push(`Узел ${node.id || index} не имеет конфигурации`);
          }
        });
        
        analysis.uniqueNodeTypes = [...new Set(analysis.nodeTypes)];
      } else {
        analysis.warnings.push('Конфигурация не содержит массив узлов');
      }
      
      // Проверяем соединения
      if (botData.configuration.connections && Array.isArray(botData.configuration.connections)) {
        analysis.hasConnections = true;
        analysis.connectionCount = botData.configuration.connections.length;
      } else if (botData.configuration.edges && Array.isArray(botData.configuration.edges)) {
        analysis.hasConnections = true;
        analysis.connectionCount = botData.configuration.edges.length;
      }
      
    } else {
      analysis.errors.push('Файл не содержит секцию configuration');
    }
    
    // Определяем валидность
    analysis.isValid = analysis.hasConfiguration && analysis.hasNodes && analysis.nodeCount > 0;
    
  } catch (error) {
    analysis.errors.push(`Ошибка анализа: ${error.message}`);
  }
  
  return analysis;
}

// Основная функция тестирования
async function runComprehensiveBotLoadingTest() {
  try {
    console.log('🚀 Начало комплексного тестирования загрузки ботов...\n');
    
    // Находим все файлы ботов
    const botFiles = findBotFiles();
    
    if (botFiles.length === 0) {
      console.log('❌ Не найдено файлов ботов для тестирования');
      return { success: false, error: 'Нет файлов ботов' };
    }
    
    console.log(`\n📊 Анализ ${botFiles.length} файлов ботов:`);
    console.log('─'.repeat(60));
    
    const botAnalyses = [];
    let validBots = 0;
    let totalNodes = 0;
    
    // Анализируем каждый бот
    for (const botFile of botFiles) {
      console.log(`\n🤖 Анализ: ${botFile.name}`);
      
      try {
        const botData = JSON.parse(fs.readFileSync(botFile.path, 'utf8'));
        const analysis = analyzeBotStructure(botData, botFile.name);
        
        botAnalyses.push({
          file: botFile,
          analysis: analysis
        });
        
        // Статистика
        if (analysis.isValid) {
          validBots++;
          console.log(`  ✅ Валидный бот`);
        } else {
          console.log(`  ❌ Проблемы с ботом`);
        }
        
        console.log(`  📊 Узлов: ${analysis.nodeCount}, Связей: ${analysis.connectionCount}`);
        console.log(`  🎯 Типов узлов: ${analysis.uniqueNodeTypes.length} (${analysis.uniqueNodeTypes.join(', ')})`);
        
        if (analysis.errors.length > 0) {
          console.log(`  ❌ Ошибки: ${analysis.errors.join(', ')}`);
        }
        
        if (analysis.warnings.length > 0) {
          console.log(`  ⚠️ Предупреждения: ${analysis.warnings.length} шт.`);
        }
        
        totalNodes += analysis.nodeCount;
        
      } catch (error) {
        console.log(`  ❌ Ошибка чтения файла: ${error.message}`);
        botAnalyses.push({
          file: botFile,
          analysis: { fileName: botFile.name, isValid: false, errors: [error.message] }
        });
      }
    }
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ ТЕСТИРОВАНИЯ ЗАГРУЗКИ БОТОВ');
    console.log('='.repeat(60));
    
    console.log(`\n📁 Файлы ботов:`);
    console.log(`   Всего найдено: ${botFiles.length}`);
    console.log(`   ✅ Валидных: ${validBots}`);
    console.log(`   ❌ С проблемами: ${botFiles.length - validBots}`);
    console.log(`   📊 Успешность: ${Math.round((validBots / botFiles.length) * 100)}%`);
    
    const allNodeTypes = [...new Set(botAnalyses.flatMap(b => b.analysis.uniqueNodeTypes || []))];
    console.log(`\n📋 Покрытие типов узлов:`);
    console.log(`   Уникальных типов: ${allNodeTypes.length}`);
    console.log(`   Типы: ${allNodeTypes.join(', ')}`);
    
    console.log(`\n🔗 Следующие шаги:`);
    console.log(`   1. Запустите сервер: start.bat`);
    console.log(`   2. Откройте редактор: http://localhost:3002`);
    console.log(`   3. Протестируйте каждый валидный бот в редакторе`);
    console.log(`   4. Проверьте отображение узлов в улучшенном стиле`);
    
    const overallSuccess = validBots > 0;
    
    return {
      success: overallSuccess,
      stats: {
        totalBots: botFiles.length,
        validBots: validBots,
        totalNodes: totalNodes,
        nodeTypes: allNodeTypes.length
      },
      botAnalyses: botAnalyses
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования загрузки ботов:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запуск тестов
if (require.main === module) {
  runComprehensiveBotLoadingTest().then(result => {
    if (result.success) {
      console.log('\n🎉 Тестирование загрузки ботов завершено успешно!');
      process.exit(0);
    } else {
      console.log(`\n⚠️ Тестирование завершено с проблемами`);
      if (result.error) {
        console.log(`Ошибка: ${result.error}`);
      }
      process.exit(1);
    }
  });
}

module.exports = { runComprehensiveBotLoadingTest, findBotFiles, analyzeBotStructure };