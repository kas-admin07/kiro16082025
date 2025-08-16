/**
 * Менеджер состояний пользователей
 */

class StateManager {
  constructor() {
    this.states = new Map();
    this.startTime = Date.now();
  }

  updateUserActivity(userId) {
    if (!this.states.has(userId)) {
      this.states.set(userId, {
        messageCount: 0,
        lastActivity: new Date(),
        variables: new Map()
      });
    }
    
    const state = this.states.get(userId);
    state.messageCount++;
    state.lastActivity = new Date();
  }

  setUserVariable(userId, key, value) {
    const state = this.states.get(userId);
    if (state) {
      state.variables.set(key, value);
    }
  }

  getUserVariable(userId, key) {
    const state = this.states.get(userId);
    return state ? state.variables.get(key) : undefined;
  }

  replaceVariables(text, userId) {
    let result = text;
    
    const state = this.states.get(userId);
    if (state) {
      result = result.replace(/{{message_count}}/g, state.messageCount);
      result = result.replace(/{{user_count}}/g, this.states.size);
      
      // Заменяем пользовательские переменные
      for (const [key, value] of state.variables) {
        result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
      }
    }
    
    // Системные переменные
    result = result.replace(/{{current_time}}/g, new Date().toLocaleString('ru-RU'));
    result = result.replace(/{{uptime}}/g, this.formatUptime());
    result = result.replace(/{{random_number}}/g, Math.floor(Math.random() * 1000));
    
    return result;
  }

  formatUptime() {
    const uptime = Date.now() - this.startTime;
    const seconds = Math.floor(uptime / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours} ч. ${minutes % 60} мин.`;
    if (minutes > 0) return `${minutes} мин. ${seconds % 60} сек.`;
    return `${seconds} сек.`;
  }

  cleanup() {
    console.log('🧹 Очистка состояний пользователей...');
    this.states.clear();
  }
}

module.exports = StateManager;
