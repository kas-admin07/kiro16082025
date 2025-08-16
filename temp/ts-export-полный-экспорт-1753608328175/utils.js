/**
 * Утилиты для работы бота
 */

class BotUtils {
  static formatTime(date) {
    return new Intl.DateTimeFormat('ru-RU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  }

  static truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  static logWithTimestamp(level, message, ...args) {
    const timestamp = this.formatTime(new Date());
    const levelEmoji = {
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌',
      success: '✅'
    };
    
    console.log(`[${timestamp}] ${levelEmoji[level] || '📝'} ${message}`, ...args);
  }
}

module.exports = BotUtils;
