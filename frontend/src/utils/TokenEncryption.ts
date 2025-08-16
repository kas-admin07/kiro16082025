/**
 * Утилита для шифрования и дешифрования токенов
 * Использует Web Crypto API для безопасного хранения токенов
 */

interface EncryptedToken {
  encrypted: string;
  iv: string;
  salt: string;
}

class TokenEncryption {
  private static readonly ALGORITHM = 'AES-GCM';
  private static readonly KEY_LENGTH = 256;
  private static readonly IV_LENGTH = 12;
  private static readonly SALT_LENGTH = 16;

  /**
   * Генерирует ключ шифрования из пароля
   */
  private static async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      {
        name: this.ALGORITHM,
        length: this.KEY_LENGTH
      },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Генерирует пароль для шифрования на основе данных пользователя
   */
  private static generatePassword(): string {
    // Используем комбинацию данных браузера для создания уникального пароля
    const userAgent = navigator.userAgent;
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36);
    
    // Создаем стабильный пароль для сессии
    let sessionKey = localStorage.getItem('bot_constructor_session_key');
    if (!sessionKey) {
      sessionKey = `${userAgent}_${random}_${timestamp}`;
      localStorage.setItem('bot_constructor_session_key', sessionKey);
    }
    
    return sessionKey;
  }

  /**
   * Шифрует токен
   */
  static async encryptToken(token: string): Promise<EncryptedToken> {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(token);
      
      // Генерируем соль и IV
      const salt = crypto.getRandomValues(new Uint8Array(this.SALT_LENGTH));
      const iv = crypto.getRandomValues(new Uint8Array(this.IV_LENGTH));
      
      // Получаем ключ шифрования
      const password = this.generatePassword();
      const key = await this.deriveKey(password, salt);
      
      // Шифруем данные
      const encrypted = await crypto.subtle.encrypt(
        {
          name: this.ALGORITHM,
          iv: iv
        },
        key,
        data
      );
      
      // Конвертируем в base64 для хранения
      return {
        encrypted: this.arrayBufferToBase64(encrypted),
        iv: this.arrayBufferToBase64(iv),
        salt: this.arrayBufferToBase64(salt)
      };
    } catch (error) {
      console.error('Ошибка шифрования токена:', error);
      throw new Error('Не удалось зашифровать токен');
    }
  }

  /**
   * Дешифрует токен
   */
  static async decryptToken(encryptedData: EncryptedToken): Promise<string> {
    try {
      // Конвертируем из base64
      const encrypted = this.base64ToArrayBuffer(encryptedData.encrypted);
      const iv = this.base64ToArrayBuffer(encryptedData.iv);
      const salt = this.base64ToArrayBuffer(encryptedData.salt);
      
      // Получаем ключ дешифрования
      const password = this.generatePassword();
      const key = await this.deriveKey(password, new Uint8Array(salt));
      
      // Дешифруем данные
      const decrypted = await crypto.subtle.decrypt(
        {
          name: this.ALGORITHM,
          iv: new Uint8Array(iv)
        },
        key,
        encrypted
      );
      
      // Конвертируем обратно в строку
      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('Ошибка дешифрования токена:', error);
      throw new Error('Не удалось расшифровать токен');
    }
  }

  /**
   * Маскирует токен для отображения в UI
   */
  static maskToken(token: string): string {
    if (!token || token.length < 8) {
      return '***';
    }
    
    const start = token.substring(0, 4);
    const end = token.substring(token.length - 4);
    const middle = '*'.repeat(Math.min(token.length - 8, 20));
    
    return `${start}${middle}${end}`;
  }

  /**
   * Проверяет, является ли токен зашифрованным
   */
  static isEncrypted(data: any): data is EncryptedToken {
    return (
      typeof data === 'object' &&
      data !== null &&
      typeof data.encrypted === 'string' &&
      typeof data.iv === 'string' &&
      typeof data.salt === 'string'
    );
  }

  /**
   * Конвертирует ArrayBuffer в base64
   */
  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Конвертирует base64 в ArrayBuffer
   */
  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  /**
   * Очищает ключи шифрования (для выхода из системы)
   */
  static clearEncryptionKeys(): void {
    localStorage.removeItem('bot_constructor_session_key');
  }
}

export default TokenEncryption;
export type { EncryptedToken };