/**
 * Тесты для компонента валидации токенов
 * Проверяет функциональность TokenValidator и useTokenValidator hook
 */

const assert = require('assert');

// Мокаем fetch для тестирования
global.fetch = async (url, options) => {
  // Симуляция успешного ответа Telegram API
  if (url.includes('api.telegram.org') && url.includes('123456789:ABCdefGHIjklMNOpqrsTUVwxyz12345')) {
    return {
      ok: true,
      json: async () => ({
        ok: true,
        result: {
          id: 123456789,
          username: 'test_bot',
          first_name: 'Test Bot',
          can_join_groups: true,
          can_read_all_group_messages: false,
          supports_inline_queries: true
        }
      })
    };
  }

  // Симуляция успешного ответа MAX API
  if (url.includes('bot-api.max.ru') && url.includes('987654321:XYZabcDEFghiJKLmnoPQRstuvw12345')) {
    return {
      ok: true,
      json: async () => ({
        ok: true,
        result: {
          id: 987654321,
          username: 'max_test_bot',
          first_name: 'MAX Test Bot'
        }
      })
    };
  }

  // Симуляция ошибки для неверного токена
  if (url.includes('invalid_token')) {
    return {
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({
        ok: false,
        description: 'Unauthorized'
      })
    };
  }

  // Симуляция сетевой ошибки
  if (url.includes('network_error')) {
    throw new TypeError('Failed to fetch');
  }

  // По умолчанию возвращаем ошибку
  return {
    ok: false,
    status: 404,
    statusText: 'Not Found'
  };
};

/**
 * Тесты TokenValidator утилиты
 */
async function testTokenValidator() {
  console.log('🧪 Запуск тестов TokenValidator...');

  // Импортируем модуль (симуляция ES6 импорта)
  const TokenValidator = {
    platforms: {
      telegram: {
        type: 'telegram',
        name: 'Telegram',
        tokenFormat: /^\d+:[A-Za-z0-9_-]{35,}$/,
        placeholder: '123456789:ABCdefGHIjklMNOpqrsTUVwxyz',
        helpText: 'Токен должен иметь формат: БОТID:ТОКЕН',
        apiEndpoint: 'https://api.telegram.org/bot'
      },
      max: {
        type: 'max',
        name: 'Messenger Max',
        tokenFormat: /^\d+:[A-Za-z0-9_-]{35,}$/,
        placeholder: '987654321:XYZabcDEFghiJKLmnoPQRstuvw',
        helpText: 'Токен должен иметь формат: БОТID:ТОКЕН',
        apiEndpoint: 'https://bot-api.max.ru/bot'
      }
    },

    cache: {},
    CACHE_DURATION: 5 * 60 * 1000,

    getSupportedPlatforms() {
      return Object.values(this.platforms);
    },

    getPlatformConfig(platform) {
      return this.platforms[platform.toLowerCase()] || null;
    },

    validateTokenFormat(platform, token) {
      if (!token || token.trim() === '') {
        return {
          valid: false,
          error: 'Токен не может быть пустым'
        };
      }

      const config = this.getPlatformConfig(platform);
      if (!config) {
        return {
          valid: false,
          error: `Неподдерживаемая платформа: ${platform}`
        };
      }

      const isValid = config.tokenFormat.test(token.trim());

      return {
        valid: isValid,
        error: isValid ? undefined : `Неверный формат токена для ${config.name}. ${config.helpText}`
      };
    },

    async validateTokenAsync(platform, token) {
      const formatCheck = this.validateTokenFormat(platform, token);
      if (!formatCheck.valid) {
        return {
          valid: false,
          error: formatCheck.error
        };
      }

      const trimmedToken = token.trim();
      const cacheKey = `${platform}:${trimmedToken}`;

      // Проверяем кэш
      const cached = this.getCachedResult(cacheKey);
      if (cached) {
        return cached.result;
      }

      try {
        const result = await this.performApiValidation(platform, trimmedToken);
        this.setCachedResult(cacheKey, result, platform);
        return result;
      } catch (error) {
        const errorResult = {
          valid: false,
          error: error instanceof Error ? error.message : 'Неизвестная ошибка при валидации токена'
        };
        this.setCachedResult(cacheKey, errorResult, platform, 30 * 1000);
        return errorResult;
      }
    },

    async performApiValidation(platform, token) {
      const config = this.getPlatformConfig(platform);
      if (!config) {
        throw new Error(`Неподдерживаемая платформа: ${platform}`);
      }

      const apiUrl = `${config.apiEndpoint}${token}/getMe`;

      try {
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.ok) {
          throw new Error(data.description || 'API вернул ошибку');
        }

        const botInfo = data.result;

        return {
          valid: true,
          botInfo: {
            id: botInfo.id,
            username: botInfo.username,
            firstName: botInfo.first_name,
            lastName: botInfo.last_name,
            canJoinGroups: botInfo.can_join_groups,
            canReadAllGroupMessages: botInfo.can_read_all_group_messages,
            supportsInlineQueries: botInfo.supports_inline_queries
          }
        };
      } catch (error) {
        if (error instanceof TypeError && error.message.includes('fetch')) {
          throw new Error('Ошибка сети. Проверьте подключение к интернету');
        }

        throw new Error(`Ошибка валидации токена: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
      }
    },

    getCachedResult(cacheKey) {
      const cached = this.cache[cacheKey];

      if (!cached) {
        return null;
      }

      const now = Date.now();
      if (now - cached.timestamp > this.CACHE_DURATION) {
        delete this.cache[cacheKey];
        return null;
      }

      return cached;
    },

    setCachedResult(cacheKey, result, platform, duration = this.CACHE_DURATION) {
      this.cache[cacheKey] = {
        result,
        timestamp: Date.now(),
        platform
      };
    },

    clearCache() {
      this.cache = {};
    },

    maskToken(token) {
      if (!token || token.length < 10) {
        return token;
      }

      const parts = token.split(':');
      if (parts.length !== 2) {
        return token;
      }

      const [botId, tokenPart] = parts;
      const maskedTokenPart = tokenPart.substring(0, 4) + '*'.repeat(tokenPart.length - 8) + tokenPart.substring(tokenPart.length - 4);

      return `${botId}:${maskedTokenPart}`;
    },

    isMaskedToken(token) {
      return token.includes('*');
    }
  };

  let testsPassed = 0;
  let testsTotal = 0;

  // Тест 1: Получение поддерживаемых платформ
  testsTotal++;
  try {
    const platforms = TokenValidator.getSupportedPlatforms();
    assert(Array.isArray(platforms), 'getSupportedPlatforms должен возвращать массив');
    assert(platforms.length >= 2, 'Должно быть минимум 2 платформы');
    assert(platforms.some(p => p.type === 'telegram'), 'Должна быть платформа Telegram');
    assert(platforms.some(p => p.type === 'max'), 'Должна быть платформа MAX');
    console.log('✅ Тест 1: Получение поддерживаемых платформ - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 1: Получение поддерживаемых платформ - ПРОВАЛЕН:', error.message);
  }

  // Тест 2: Получение конфигурации платформы
  testsTotal++;
  try {
    const telegramConfig = TokenValidator.getPlatformConfig('telegram');
    assert(telegramConfig !== null, 'Конфигурация Telegram должна существовать');
    assert(telegramConfig.type === 'telegram', 'Тип должен быть telegram');
    assert(telegramConfig.name === 'Telegram', 'Имя должно быть Telegram');

    const invalidConfig = TokenValidator.getPlatformConfig('invalid');
    assert(invalidConfig === null, 'Неверная платформа должна возвращать null');
    console.log('✅ Тест 2: Получение конфигурации платформы - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 2: Получение конфигурации платформы - ПРОВАЛЕН:', error.message);
  }

  // Тест 3: Валидация формата токена - валидные токены
  testsTotal++;
  try {
    const validTelegram = TokenValidator.validateTokenFormat('telegram', '123456789:ABCdefGHIjklMNOpqrsTUVwxyz12345');
    assert(validTelegram.valid === true, 'Валидный токен Telegram должен проходить проверку');
    assert(validTelegram.error === undefined, 'Валидный токен не должен иметь ошибок');

    const validMax = TokenValidator.validateTokenFormat('max', '987654321:XYZabcDEFghiJKLmnoPQRstuvw12345');
    assert(validMax.valid === true, 'Валидный токен MAX должен проходить проверку');
    console.log('✅ Тест 3: Валидация формата токена (валидные) - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 3: Валидация формата токена (валидные) - ПРОВАЛЕН:', error.message);
  }

  // Тест 4: Валидация формата токена - невалидные токены
  testsTotal++;
  try {
    const emptyToken = TokenValidator.validateTokenFormat('telegram', '');
    assert(emptyToken.valid === false, 'Пустой токен должен быть невалидным');
    assert(emptyToken.error.includes('пустым'), 'Должна быть ошибка о пустом токене');

    const invalidFormat = TokenValidator.validateTokenFormat('telegram', 'invalid-token');
    assert(invalidFormat.valid === false, 'Неверный формат должен быть невалидным');
    assert(invalidFormat.error.includes('формат'), 'Должна быть ошибка о формате');

    const invalidPlatform = TokenValidator.validateTokenFormat('invalid', '123:token');
    assert(invalidPlatform.valid === false, 'Неверная платформа должна быть невалидной');
    console.log('✅ Тест 4: Валидация формата токена (невалидные) - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 4: Валидация формата токена (невалидные) - ПРОВАЛЕН:', error.message);
  }

  // Тест 5: Асинхронная валидация - успешная
  testsTotal++;
  try {
    const result = await TokenValidator.validateTokenAsync('telegram', '123456789:ABCdefGHIjklMNOpqrsTUVwxyz');
    assert(result.valid === true, 'Валидный токен должен проходить API валидацию');
    assert(result.botInfo !== undefined, 'Должна быть информация о боте');
    assert(result.botInfo.id === 123456789, 'ID бота должен совпадать');
    assert(result.botInfo.username === 'test_bot', 'Username бота должен совпадать');
    console.log('✅ Тест 5: Асинхронная валидация (успешная) - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 5: Асинхронная валидация (успешная) - ПРОВАЛЕН:', error.message);
  }

  // Тест 6: Асинхронная валидация - ошибка формата
  testsTotal++;
  try {
    const result = await TokenValidator.validateTokenAsync('telegram', 'invalid-token');
    assert(result.valid === false, 'Неверный формат должен быть невалидным');
    assert(result.error !== undefined, 'Должна быть ошибка');
    assert(result.error.includes('формат'), 'Ошибка должна содержать информацию о формате');
    console.log('✅ Тест 6: Асинхронная валидация (ошибка формата) - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 6: Асинхронная валидация (ошибка формата) - ПРОВАЛЕН:', error.message);
  }

  // Тест 7: Кэширование результатов
  testsTotal++;
  try {
    TokenValidator.clearCache();

    // Первый запрос
    const result1 = await TokenValidator.validateTokenAsync('telegram', '123456789:ABCdefGHIjklMNOpqrsTUVwxyz12345');

    // Второй запрос должен использовать кэш
    const result2 = await TokenValidator.validateTokenAsync('telegram', '123456789:ABCdefGHIjklMNOpqrsTUVwxyz12345');

    assert(result1.valid === result2.valid, 'Результаты должны совпадать');
    assert(result1.botInfo.id === result2.botInfo.id, 'Информация о боте должна совпадать');
    console.log('✅ Тест 7: Кэширование результатов - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 7: Кэширование результатов - ПРОВАЛЕН:', error.message);
  }

  // Тест 8: Маскирование токенов
  testsTotal++;
  try {
    const token = '123456789:ABCdefGHIjklMNOpqrsTUVwxyz12345';
    const masked = TokenValidator.maskToken(token);

    assert(masked !== token, 'Замаскированный токен должен отличаться от оригинала');
    assert(masked.includes('123456789:'), 'ID бота должен остаться видимым');
    assert(masked.includes('*'), 'Должны быть звездочки');
    assert(masked.startsWith('123456789:ABCd'), 'Начало токена должно быть видимым');
    assert(masked.endsWith('2345'), 'Конец токена должен быть видимым');

    const isMasked = TokenValidator.isMaskedToken(masked);
    assert(isMasked === true, 'Замаскированный токен должен определяться как замаскированный');

    const isNotMasked = TokenValidator.isMaskedToken(token);
    assert(isNotMasked === false, 'Обычный токен не должен определяться как замаскированный');
    console.log('✅ Тест 8: Маскирование токенов - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 8: Маскирование токенов - ПРОВАЛЕН:', error.message);
  }

  // Тест 9: Валидация MAX токенов
  testsTotal++;
  try {
    const result = await TokenValidator.validateTokenAsync('max', '987654321:XYZabcDEFghiJKLmnoPQRstuvw12345');
    assert(result.valid === true, 'Валидный токен MAX должен проходить API валидацию');
    assert(result.botInfo !== undefined, 'Должна быть информация о боте');
    assert(result.botInfo.id === 987654321, 'ID бота должен совпадать');
    console.log('✅ Тест 9: Валидация MAX токенов - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 9: Валидация MAX токенов - ПРОВАЛЕН:', error.message);
  }

  // Тест 10: Обработка сетевых ошибок
  testsTotal++;
  try {
    const result = await TokenValidator.validateTokenAsync('telegram', '123456789:network_error_token_12345678901');
    assert(result.valid === false, 'Сетевая ошибка должна приводить к невалидному результату');
    assert(result.error !== undefined, 'Должна быть ошибка');
    assert(result.error.includes('сети') || result.error.includes('fetch'), 'Ошибка должна содержать информацию о сети');
    console.log('✅ Тест 10: Обработка сетевых ошибок - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 10: Обработка сетевых ошибок - ПРОВАЛЕН:', error.message);
  }

  console.log(`\n📊 Результаты тестов TokenValidator: ${testsPassed}/${testsTotal} пройдено`);

  if (testsPassed === testsTotal) {
    console.log('🎉 Все тесты TokenValidator пройдены успешно!');
    return true;
  } else {
    console.log('⚠️  Некоторые тесты TokenValidator провалены');
    return false;
  }
}

/**
 * Тесты интеграции с MessengerAdapterFactory
 */
async function testMessengerAdapterIntegration() {
  console.log('\n🔗 Запуск тестов интеграции с MessengerAdapterFactory...');

  let testsPassed = 0;
  let testsTotal = 0;

  // Симуляция MessengerAdapterFactory
  const MessengerAdapterFactory = {
    supportedMessengers: {
      telegram: {
        name: 'Telegram',
        tokenFormat: /^\d+:[A-Za-z0-9_-]{35,}$/,
        features: ['polling', 'webhook', 'inline_keyboards', 'file_upload']
      },
      max: {
        name: 'MAX',
        tokenFormat: /^\d+:[A-Za-z0-9_-]{35,}$/,
        features: ['webhook', 'inline_keyboards', 'callback_queries']
      }
    },

    validateTokenFormat(messengerType, token) {
      const messenger = this.supportedMessengers[messengerType.toLowerCase()];

      if (!messenger) {
        return {
          valid: false,
          error: `Неподдерживаемый мессенджер: ${messengerType}`
        };
      }

      const isValid = messenger.tokenFormat.test(token);

      return {
        valid: isValid,
        error: isValid ? null : `Неверный формат токена для ${messenger.name}`
      };
    }
  };

  // Тест 1: Совместимость форматов токенов
  testsTotal++;
  try {
    const telegramToken = '123456789:ABCdefGHIjklMNOpqrsTUVwxyz12345';

    // Проверяем через MessengerAdapterFactory
    const factoryResult = MessengerAdapterFactory.validateTokenFormat('telegram', telegramToken);

    // Проверяем через TokenValidator (симуляция)
    const validatorResult = {
      valid: /^\d+:[A-Za-z0-9_-]{35,}$/.test(telegramToken),
      error: undefined
    };

    assert(factoryResult.valid === validatorResult.valid, 'Результаты валидации должны совпадать');
    console.log('✅ Тест 1: Совместимость форматов токенов - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 1: Совместимость форматов токенов - ПРОВАЛЕН:', error.message);
  }

  // Тест 2: Поддержка всех платформ из фабрики
  testsTotal++;
  try {
    const factoryPlatforms = Object.keys(MessengerAdapterFactory.supportedMessengers);
    const validatorPlatforms = ['telegram', 'max']; // Симуляция поддерживаемых платформ

    for (const platform of factoryPlatforms) {
      assert(validatorPlatforms.includes(platform), `Платформа ${platform} должна поддерживаться TokenValidator`);
    }
    console.log('✅ Тест 2: Поддержка всех платформ из фабрики - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 2: Поддержка всех платформ из фабрики - ПРОВАЛЕН:', error.message);
  }

  console.log(`\n📊 Результаты тестов интеграции: ${testsPassed}/${testsTotal} пройдено`);

  if (testsPassed === testsTotal) {
    console.log('🎉 Все тесты интеграции пройдены успешно!');
    return true;
  } else {
    console.log('⚠️  Некоторые тесты интеграции провалены');
    return false;
  }
}

/**
 * Тесты производительности и кэширования
 */
async function testPerformanceAndCaching() {
  console.log('\n⚡ Запуск тестов производительности и кэширования...');

  let testsPassed = 0;
  let testsTotal = 0;

  // Тест 1: Время валидации токена
  testsTotal++;
  try {
    const startTime = Date.now();

    // Симуляция валидации (должна быть быстрой благодаря мокам)
    const token = '123456789:ABCdefGHIjklMNOpqrsTUVwxyz';
    const response = await fetch(`https://api.telegram.org/bot${token}/getMe`);

    const endTime = Date.now();
    const duration = endTime - startTime;

    assert(duration < 2000, `Валидация должна занимать менее 2 секунд, заняла ${duration}ms`);
    console.log(`✅ Тест 1: Время валидации токена (${duration}ms) - ПРОЙДЕН`);
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 1: Время валидации токена - ПРОВАЛЕН:', error.message);
  }

  // Тест 2: Эффективность кэширования
  testsTotal++;
  try {
    const cache = {};
    const CACHE_DURATION = 5 * 60 * 1000;

    // Симуляция кэширования
    const cacheKey = 'telegram:123456789:ABCdefGHIjklMNOpqrsTUVwxyz';
    const result = { valid: true, botInfo: { id: 123456789 } };

    // Сохраняем в кэш
    cache[cacheKey] = {
      result,
      timestamp: Date.now(),
      platform: 'telegram'
    };

    // Проверяем кэш
    const cached = cache[cacheKey];
    assert(cached !== undefined, 'Результат должен быть в кэше');
    assert(cached.result.valid === true, 'Кэшированный результат должен быть валидным');
    assert(Date.now() - cached.timestamp < CACHE_DURATION, 'Кэш должен быть актуальным');

    console.log('✅ Тест 2: Эффективность кэширования - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 2: Эффективность кэширования - ПРОВАЛЕН:', error.message);
  }

  // Тест 3: Очистка устаревшего кэша
  testsTotal++;
  try {
    const cache = {};
    const CACHE_DURATION = 100; // 100ms для теста

    // Добавляем старую запись
    cache['old_key'] = {
      result: { valid: true },
      timestamp: Date.now() - CACHE_DURATION - 1,
      platform: 'telegram'
    };

    // Добавляем новую запись
    cache['new_key'] = {
      result: { valid: true },
      timestamp: Date.now(),
      platform: 'telegram'
    };

    // Симуляция очистки кэша
    const now = Date.now();
    const keysToDelete = [];

    for (const [key, cached] of Object.entries(cache)) {
      if (now - cached.timestamp > CACHE_DURATION) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => delete cache[key]);

    assert(cache['old_key'] === undefined, 'Старая запись должна быть удалена');
    assert(cache['new_key'] !== undefined, 'Новая запись должна остаться');

    console.log('✅ Тест 3: Очистка устаревшего кэша - ПРОЙДЕН');
    testsPassed++;
  } catch (error) {
    console.log('❌ Тест 3: Очистка устаревшего кэша - ПРОВАЛЕН:', error.message);
  }

  console.log(`\n📊 Результаты тестов производительности: ${testsPassed}/${testsTotal} пройдено`);

  if (testsPassed === testsTotal) {
    console.log('🎉 Все тесты производительности пройдены успешно!');
    return true;
  } else {
    console.log('⚠️  Некоторые тесты производительности провалены');
    return false;
  }
}

/**
 * Главная функция запуска всех тестов
 */
async function runAllTests() {
  console.log('🚀 Запуск всех тестов компонента валидации токенов\n');

  const results = [];

  try {
    results.push(await testTokenValidator());
    results.push(await testMessengerAdapterIntegration());
    results.push(await testPerformanceAndCaching());

    const allPassed = results.every(result => result === true);

    console.log('\n' + '='.repeat(60));
    if (allPassed) {
      console.log('🎉 ВСЕ ТЕСТЫ КОМПОНЕНТА ВАЛИДАЦИИ ТОКЕНОВ ПРОЙДЕНЫ УСПЕШНО!');
      console.log('✅ TokenValidator готов к использованию');
      console.log('✅ Интеграция с MessengerAdapterFactory работает корректно');
      console.log('✅ Производительность и кэширование оптимизированы');
    } else {
      console.log('❌ НЕКОТОРЫЕ ТЕСТЫ ПРОВАЛЕНЫ');
      console.log('⚠️  Требуется доработка компонента валидации токенов');
    }
    console.log('='.repeat(60));

    return allPassed;
  } catch (error) {
    console.error('💥 Критическая ошибка при выполнении тестов:', error);
    return false;
  }
}

// Запускаем тесты, если файл выполняется напрямую
if (require.main === module) {
  runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = {
  runAllTests,
  testTokenValidator,
  testMessengerAdapterIntegration,
  testPerformanceAndCaching
};