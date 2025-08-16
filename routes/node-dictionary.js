const express = require('express');
const NodeDictionary = require('../data/node-dictionary');
const router = express.Router();

// Создаем экземпляр словаря
const dictionary = new NodeDictionary();

/**
 * GET /api/node-dictionary
 * Получить полный словарь узлов
 */
router.get('/', (req, res) => {
  try {
    const dictionaryData = dictionary.toJSON();
    res.json(dictionaryData);
  } catch (error) {
    console.error('Ошибка получения словаря узлов:', error);
    res.status(500).json({ 
      error: 'Ошибка получения словаря узлов',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/node/:key
 * Получить конкретный узел по ключу
 */
router.get('/node/:key', (req, res) => {
  try {
    const { key } = req.params;
    const node = dictionary.getNode(key);
    
    if (!node) {
      return res.status(404).json({ 
        error: 'Узел не найден',
        key 
      });
    }
    
    res.json(node);
  } catch (error) {
    console.error('Ошибка получения узла:', error);
    res.status(500).json({ 
      error: 'Ошибка получения узла',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/types
 * Получить все типы узлов
 */
router.get('/types', (req, res) => {
  try {
    const types = dictionary.getNodeTypes();
    res.json({ types });
  } catch (error) {
    console.error('Ошибка получения типов узлов:', error);
    res.status(500).json({ 
      error: 'Ошибка получения типов узлов',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/configurations
 * Получить все конфигурации узлов для фронтенда
 */
router.get('/configurations', (req, res) => {
  try {
    const configurations = dictionary.getAllConfigurations();
    res.json({ configurations });
  } catch (error) {
    console.error('Ошибка получения конфигураций узлов:', error);
    res.status(500).json({ 
      error: 'Ошибка получения конфигураций узлов',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/configuration/:type
 * Получить конфигурацию конкретного типа узла
 */
router.get('/configuration/:type', (req, res) => {
  try {
    const { type } = req.params;
    const configuration = dictionary.getNodeConfiguration(type);
    
    if (!configuration) {
      return res.status(404).json({ 
        error: 'Конфигурация узла не найдена',
        type 
      });
    }
    
    res.json(configuration);
  } catch (error) {
    console.error('Ошибка получения конфигурации узла:', error);
    res.status(500).json({ 
      error: 'Ошибка получения конфигурации узла',
      details: error.message 
    });
  }
});

/**
 * POST /api/node-dictionary/validate
 * Валидация узла
 */
router.post('/validate', (req, res) => {
  try {
    const { nodeType, nodeData } = req.body;
    
    if (!nodeType) {
      return res.status(400).json({ 
        error: 'Не указан тип узла' 
      });
    }
    
    const validation = dictionary.validateNode(nodeType, nodeData || {});
    res.json(validation);
  } catch (error) {
    console.error('Ошибка валидации узла:', error);
    res.status(500).json({ 
      error: 'Ошибка валидации узла',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/category/:category
 * Получить узлы по категории
 */
router.get('/category/:category', (req, res) => {
  try {
    const { category } = req.params;
    const nodes = dictionary.getNodesByCategory(category);
    res.json(nodes);
  } catch (error) {
    console.error('Ошибка получения узлов категории:', error);
    res.status(500).json({ 
      error: 'Ошибка получения узлов категории',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/stats
 * Получить статистику словаря
 */
router.get('/stats', (req, res) => {
  try {
    const stats = dictionary.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Ошибка получения статистики словаря:', error);
    res.status(500).json({ 
      error: 'Ошибка получения статистики словаря',
      details: error.message 
    });
  }
});

/**
 * POST /api/node-dictionary/register
 * Регистрация нового узла (функциональность NodeRegistry)
 */
router.post('/register', (req, res) => {
  try {
    const nodeConfig = req.body;
    
    if (!nodeConfig.type) {
      return res.status(400).json({ 
        error: 'Не указан тип узла' 
      });
    }
    
    if (!nodeConfig.name) {
      return res.status(400).json({ 
        error: 'Не указано имя узла' 
      });
    }
    
    if (!nodeConfig.category) {
      return res.status(400).json({ 
        error: 'Не указана категория узла' 
      });
    }
    
    const success = dictionary.registerNode(nodeConfig);
    
    if (success) {
      res.json({ 
        success: true,
        message: `Узел ${nodeConfig.type} успешно зарегистрирован`,
        nodeType: nodeConfig.type
      });
    } else {
      res.status(500).json({ 
        error: 'Ошибка регистрации узла' 
      });
    }
  } catch (error) {
    console.error('Ошибка регистрации узла:', error);
    res.status(500).json({ 
      error: 'Ошибка регистрации узла',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/schema/:type
 * Получить схему узла для валидации
 */
router.get('/schema/:type', (req, res) => {
  try {
    const { type } = req.params;
    const schema = dictionary.getNodeSchema(type);
    
    if (!schema) {
      return res.status(404).json({ 
        error: 'Схема узла не найдена',
        type 
      });
    }
    
    res.json(schema);
  } catch (error) {
    console.error('Ошибка получения схемы узла:', error);
    res.status(500).json({ 
      error: 'Ошибка получения схемы узла',
      details: error.message 
    });
  }
});

/**
 * PUT /api/node-dictionary/color/:type
 * Обновить цвет узла
 */
router.put('/color/:type', (req, res) => {
  try {
    const { type } = req.params;
    const { color } = req.body;
    
    if (!color) {
      return res.status(400).json({ 
        error: 'Не указан цвет' 
      });
    }
    
    const success = dictionary.updateNodeColor(type, color);
    
    if (success) {
      res.json({ 
        success: true,
        message: `Цвет узла ${type} обновлен`,
        color
      });
    } else {
      res.status(404).json({ 
        error: 'Узел не найден',
        type 
      });
    }
  } catch (error) {
    console.error('Ошибка обновления цвета узла:', error);
    res.status(500).json({ 
      error: 'Ошибка обновления цвета узла',
      details: error.message 
    });
  }
});

/**
 * GET /api/node-dictionary/registry-compatible
 * Получить все узлы в формате совместимом с NodeRegistry
 */
router.get('/registry-compatible', (req, res) => {
  try {
    const nodes = dictionary.getRegistryCompatibleNodes();
    res.json({ nodes });
  } catch (error) {
    console.error('Ошибка получения узлов в формате NodeRegistry:', error);
    res.status(500).json({ 
      error: 'Ошибка получения узлов в формате NodeRegistry',
      details: error.message 
    });
  }
});

module.exports = router;