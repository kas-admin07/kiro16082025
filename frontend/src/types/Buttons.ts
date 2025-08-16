// Типы кнопок для Telegram Bot API
// Поддерживает все типы InlineKeyboard кнопок

export type ButtonType = 
  | 'callback_data'
  | 'url'
  | 'web_app'
  | 'login_url'
  | 'switch_inline_query'
  | 'switch_inline_query_current_chat'
  | 'pay';

// Базовая кнопка
export interface Button {
  text: string; // 1-64 символа
  type: ButtonType;
  id: string; // уникальный ID для редактора
}

// Специфичные типы кнопок
export interface CallbackButton extends Button {
  type: 'callback_data';
  callback_data: string; // до 64 байт
  action?: string; // действие в боте
}

export interface UrlButton extends Button {
  type: 'url';
  url: string;
}

export interface WebAppButton extends Button {
  type: 'web_app';
  web_app: {
    url: string;
  };
}

export interface LoginUrlButton extends Button {
  type: 'login_url';
  login_url: {
    url: string;
    forward_text?: string;
    bot_username?: string;
    request_write_access?: boolean;
  };
}

export interface SwitchInlineQueryButton extends Button {
  type: 'switch_inline_query';
  switch_inline_query: string;
}

export interface SwitchInlineQueryCurrentChatButton extends Button {
  type: 'switch_inline_query_current_chat';
  switch_inline_query_current_chat: string;
}

export interface PayButton extends Button {
  type: 'pay';
  pay: boolean; // всегда true
}

// Объединенный тип всех кнопок
export type InlineButton = 
  | CallbackButton 
  | UrlButton 
  | WebAppButton 
  | LoginUrlButton 
  | SwitchInlineQueryButton 
  | SwitchInlineQueryCurrentChatButton 
  | PayButton;

// Ошибка валидации
export interface ValidationError {
  type: 'error' | 'warning';
  field: string;
  message: string;
  buttonId?: string;
  rowIndex?: number;
  colIndex?: number;
}

// Результат валидации
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

// Клавиатура
export interface InlineKeyboard {
  id: string;
  name?: string;
  rows: InlineButton[][];
  validation: ValidationResult;
}

// Ограничения Telegram API
export const TELEGRAM_LIMITS = {
  MAX_BUTTONS_PER_ROW: 8,
  MAX_BUTTONS_TOTAL: 100,
  MAX_CALLBACK_DATA_BYTES: 64,
  MAX_BUTTON_TEXT_LENGTH: 64,
  MIN_BUTTON_TEXT_LENGTH: 1
} as const;

// Типы для совместимости с существующим кодом
export interface MenuButton {
  id: string;
  text: string;
  type: 'callback' | 'url' | 'contact' | 'location';
  value: string;
  row: number;
  column: number;
}

// Функция конвертации старых кнопок в новые
export function convertMenuButtonToInlineButton(menuButton: MenuButton): InlineButton {
  const baseButton = {
    id: menuButton.id,
    text: menuButton.text
  };

  switch (menuButton.type) {
    case 'callback':
      return {
        ...baseButton,
        type: 'callback_data' as const,
        callback_data: menuButton.value
      };
    case 'url':
      return {
        ...baseButton,
        type: 'url' as const,
        url: menuButton.value
      };
    default:
      // contact и location не поддерживаются в InlineKeyboard
      // конвертируем в callback
      return {
        ...baseButton,
        type: 'callback_data' as const,
        callback_data: `${menuButton.type}_${menuButton.value}`
      };
  }
}

// Функция конвертации новых кнопок в старые (для обратной совместимости)
export function convertInlineButtonToMenuButton(inlineButton: InlineButton, row: number, column: number): MenuButton {
  const baseButton = {
    id: inlineButton.id,
    text: inlineButton.text,
    row,
    column
  };

  switch (inlineButton.type) {
    case 'callback_data':
      return {
        ...baseButton,
        type: 'callback' as const,
        value: inlineButton.callback_data
      };
    case 'url':
      return {
        ...baseButton,
        type: 'url' as const,
        value: inlineButton.url
      };
    default:
      return {
        ...baseButton,
        type: 'callback' as const,
        value: `${inlineButton.type}_action`
      };
  }
}

// Функции для конвертации между старыми и новыми типами кнопок
export const convertMenuButtonsToInlineKeyboard = (menuButtons: MenuButton[]): InlineKeyboard => {
  if (!menuButtons || menuButtons.length === 0) {
    return {
      id: 'keyboard_' + Date.now(),
      rows: [],
      validation: { valid: true, errors: [], warnings: [] }
    };
  }

  // Группируем кнопки по рядам
  const rowsMap = new Map<number, MenuButton[]>();
  menuButtons.forEach(button => {
    const row = button.row || 0;
    if (!rowsMap.has(row)) {
      rowsMap.set(row, []);
    }
    rowsMap.get(row)!.push(button);
  });

  // Сортируем ряды и создаем инлайн-клавиатуру
  const sortedRows = Array.from(rowsMap.keys()).sort((a, b) => a - b);
  const rows = sortedRows.map(rowIndex => {
    const rowButtons = rowsMap.get(rowIndex)!;
    // Сортируем кнопки в ряду по колонкам
    rowButtons.sort((a, b) => (a.column || 0) - (b.column || 0));
    
    return rowButtons.map(button => {
      return convertMenuButtonToInlineButton(button);
    });
  });

  return {
    id: 'keyboard_' + Date.now(),
    rows,
    validation: { valid: true, errors: [], warnings: [] }
  };
};

export const convertInlineKeyboardToMenuButtons = (inlineKeyboard: InlineKeyboard): MenuButton[] => {
  if (!inlineKeyboard?.rows || inlineKeyboard.rows.length === 0) {
    return [];
  }

  const menuButtons: MenuButton[] = [];
  let buttonId = 1;

  inlineKeyboard.rows.forEach((row, rowIndex) => {
    row.forEach((button, columnIndex) => {
      const menuButton = convertInlineButtonToMenuButton(button, rowIndex, columnIndex);
      menuButton.id = `btn_${buttonId++}`;
      menuButtons.push(menuButton);
    });
  });

  return menuButtons;
 };

 // Используем экспортированную функцию convertMenuButtonToInlineButton

 // Функция convertInlineButtonToMenuButton уже экспортирована выше