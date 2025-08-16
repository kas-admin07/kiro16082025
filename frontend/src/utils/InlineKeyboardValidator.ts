import { 
  InlineKeyboard, 
  InlineButton, 
  ValidationResult, 
  ValidationError, 
  TELEGRAM_LIMITS 
} from '../types/Buttons';

/**
 * Валидатор для InlineKeyboard согласно ограничениям Telegram Bot API
 * Проверяет все ограничения и возвращает детальные ошибки и предупреждения
 */
export class InlineKeyboardValidator {
  /**
   * Валидация всей клавиатуры
   */
  validate(keyboard: InlineKeyboard): ValidationResult {
    const errors: ValidationError[] = [];
    
    // Проверка общих ограничений клавиатуры
    errors.push(...this.validateKeyboardStructure(keyboard));
    
    // Проверка каждого ряда
    keyboard.rows.forEach((row, rowIndex) => {
      errors.push(...this.validateRow(row, rowIndex));
      
      // Проверка каждой кнопки в ряду
      row.forEach((button, colIndex) => {
        errors.push(...this.validateButton(button, rowIndex, colIndex));
      });
    });
    
    return {
      valid: errors.filter(e => e.type === 'error').length === 0,
      errors: errors.filter(e => e.type === 'error'),
      warnings: errors.filter(e => e.type === 'warning')
    };
  }
  
  /**
   * Валидация структуры клавиатуры
   */
  private validateKeyboardStructure(keyboard: InlineKeyboard): ValidationError[] {
    const errors: ValidationError[] = [];
    
    // Проверка на пустую клавиатуру
    if (keyboard.rows.length === 0) {
      errors.push({
        type: 'error',
        field: 'keyboard',
        message: 'Клавиатура не может быть пустой'
      });
      return errors;
    }
    
    // Подсчет общего количества кнопок
    const totalButtons = keyboard.rows.flat().length;
    if (totalButtons > TELEGRAM_LIMITS.MAX_BUTTONS_TOTAL) {
      errors.push({
        type: 'error',
        field: 'keyboard',
        message: `Максимум ${TELEGRAM_LIMITS.MAX_BUTTONS_TOTAL} кнопок на клавиатуру (сейчас: ${totalButtons})`
      });
    }
    
    // Предупреждение о большом количестве кнопок
    if (totalButtons > 50) {
      errors.push({
        type: 'warning',
        field: 'keyboard',
        message: `Большое количество кнопок (${totalButtons}) может ухудшить UX`
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация ряда кнопок
   */
  private validateRow(row: InlineButton[], rowIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    
    // Проверка количества кнопок в ряду
    if (row.length > TELEGRAM_LIMITS.MAX_BUTTONS_PER_ROW) {
      errors.push({
        type: 'error',
        field: 'row',
        message: `Максимум ${TELEGRAM_LIMITS.MAX_BUTTONS_PER_ROW} кнопок в ряду (сейчас: ${row.length})`,
        rowIndex
      });
    }
    
    // Проверка на пустой ряд
    if (row.length === 0) {
      errors.push({
        type: 'warning',
        field: 'row',
        message: 'Пустой ряд кнопок',
        rowIndex
      });
    }
    
    // Проверка на дублирующиеся ID в ряду
    const buttonIds = row.map(btn => btn.id);
    const duplicateIds = buttonIds.filter((id, index) => buttonIds.indexOf(id) !== index);
    if (duplicateIds.length > 0) {
      errors.push({
        type: 'error',
        field: 'row',
        message: `Дублирующиеся ID кнопок в ряду: ${duplicateIds.join(', ')}`,
        rowIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация отдельной кнопки
   */
  private validateButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    
    // Проверка текста кнопки
    errors.push(...this.validateButtonText(button, rowIndex, colIndex));
    
    // Проверка специфичных полей в зависимости от типа
    switch (button.type) {
      case 'callback_data':
        errors.push(...this.validateCallbackButton(button, rowIndex, colIndex));
        break;
      case 'url':
        errors.push(...this.validateUrlButton(button, rowIndex, colIndex));
        break;
      case 'web_app':
        errors.push(...this.validateWebAppButton(button, rowIndex, colIndex));
        break;
      case 'login_url':
        errors.push(...this.validateLoginUrlButton(button, rowIndex, colIndex));
        break;
      case 'switch_inline_query':
        errors.push(...this.validateSwitchInlineQueryButton(button, rowIndex, colIndex));
        break;
      case 'switch_inline_query_current_chat':
        errors.push(...this.validateSwitchInlineQueryCurrentChatButton(button, rowIndex, colIndex));
        break;
      case 'pay':
        errors.push(...this.validatePayButton(button, rowIndex, colIndex));
        break;
    }
    
    return errors;
  }
  
  /**
   * Валидация текста кнопки
   */
  private validateButtonText(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (!button.text || button.text.length === 0) {
      errors.push({
        type: 'error',
        field: 'text',
        message: 'Текст кнопки обязателен',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    } else if (button.text.length > TELEGRAM_LIMITS.MAX_BUTTON_TEXT_LENGTH) {
      errors.push({
        type: 'error',
        field: 'text',
        message: `Текст кнопки не может быть длиннее ${TELEGRAM_LIMITS.MAX_BUTTON_TEXT_LENGTH} символов (сейчас: ${button.text.length})`,
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    } else if (button.text.length < TELEGRAM_LIMITS.MIN_BUTTON_TEXT_LENGTH) {
      errors.push({
        type: 'error',
        field: 'text',
        message: `Текст кнопки не может быть короче ${TELEGRAM_LIMITS.MIN_BUTTON_TEXT_LENGTH} символа`,
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    // Предупреждение о длинном тексте
    if (button.text.length > 20) {
      errors.push({
        type: 'warning',
        field: 'text',
        message: `Длинный текст кнопки (${button.text.length} символов) может не поместиться`,
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация callback кнопки
   */
  private validateCallbackButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const callbackButton = button as any;
    
    if (!callbackButton.callback_data) {
      errors.push({
        type: 'error',
        field: 'callback_data',
        message: 'callback_data обязателен для callback кнопки',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    } else {
      const byteLength = new TextEncoder().encode(callbackButton.callback_data).length;
      if (byteLength > TELEGRAM_LIMITS.MAX_CALLBACK_DATA_BYTES) {
        errors.push({
          type: 'error',
          field: 'callback_data',
          message: `callback_data не может быть длиннее ${TELEGRAM_LIMITS.MAX_CALLBACK_DATA_BYTES} байт (сейчас: ${byteLength})`,
          buttonId: button.id,
          rowIndex,
          colIndex
        });
      }
    }
    
    return errors;
  }
  
  /**
   * Валидация URL кнопки
   */
  private validateUrlButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const urlButton = button as any;
    
    if (!urlButton.url) {
      errors.push({
        type: 'error',
        field: 'url',
        message: 'URL обязателен для URL кнопки',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    } else if (!this.isValidUrl(urlButton.url)) {
      errors.push({
        type: 'error',
        field: 'url',
        message: 'Некорректный URL',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация WebApp кнопки
   */
  private validateWebAppButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const webAppButton = button as any;
    
    if (!webAppButton.web_app?.url) {
      errors.push({
        type: 'error',
        field: 'web_app.url',
        message: 'URL обязателен для WebApp кнопки',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    } else if (!this.isValidUrl(webAppButton.web_app.url)) {
      errors.push({
        type: 'error',
        field: 'web_app.url',
        message: 'Некорректный URL для WebApp',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация LoginUrl кнопки
   */
  private validateLoginUrlButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const loginUrlButton = button as any;
    
    if (!loginUrlButton.login_url?.url) {
      errors.push({
        type: 'error',
        field: 'login_url.url',
        message: 'URL обязателен для LoginUrl кнопки',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    } else if (!this.isValidUrl(loginUrlButton.login_url.url)) {
      errors.push({
        type: 'error',
        field: 'login_url.url',
        message: 'Некорректный URL для LoginUrl',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация SwitchInlineQuery кнопки
   */
  private validateSwitchInlineQueryButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const switchButton = button as any;
    
    if (switchButton.switch_inline_query === undefined) {
      errors.push({
        type: 'error',
        field: 'switch_inline_query',
        message: 'switch_inline_query обязателен (может быть пустой строкой)',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация SwitchInlineQueryCurrentChat кнопки
   */
  private validateSwitchInlineQueryCurrentChatButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const switchButton = button as any;
    
    if (switchButton.switch_inline_query_current_chat === undefined) {
      errors.push({
        type: 'error',
        field: 'switch_inline_query_current_chat',
        message: 'switch_inline_query_current_chat обязателен (может быть пустой строкой)',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Валидация Pay кнопки
   */
  private validatePayButton(button: InlineButton, rowIndex: number, colIndex: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const payButton = button as any;
    
    if (payButton.pay !== true) {
      errors.push({
        type: 'error',
        field: 'pay',
        message: 'Поле pay должно быть true для платежной кнопки',
        buttonId: button.id,
        rowIndex,
        colIndex
      });
    }
    
    return errors;
  }
  
  /**
   * Проверка валидности URL
   */
  private isValidUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return ['http:', 'https:', 'tg:'].includes(urlObj.protocol);
    } catch {
      return false;
    }
  }
  
  /**
   * Быстрая валидация одной кнопки
   */
  validateSingleButton(button: InlineButton): ValidationError[] {
    return this.validateButton(button, 0, 0);
  }
  
  /**
   * Проверка, может ли кнопка быть добавлена в ряд
   */
  canAddButtonToRow(row: InlineButton[]): boolean {
    return row.length < TELEGRAM_LIMITS.MAX_BUTTONS_PER_ROW;
  }
  
  /**
   * Проверка, может ли быть добавлена новая кнопка в клавиатуру
   */
  canAddButtonToKeyboard(keyboard: InlineKeyboard): boolean {
    const totalButtons = keyboard.rows.flat().length;
    return totalButtons < TELEGRAM_LIMITS.MAX_BUTTONS_TOTAL;
  }
}

// Экспорт экземпляра валидатора
export const inlineKeyboardValidator = new InlineKeyboardValidator();