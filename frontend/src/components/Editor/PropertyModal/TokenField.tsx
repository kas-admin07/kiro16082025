import React, { useState, useEffect } from 'react';
import { useTokenValidator } from '../../../hooks/useTokenValidator';
import { useBotData } from '../../../hooks/useBotData';
import TokenEncryption from '../../../utils/TokenEncryption';
import { PropertyField } from './types';
import styles from './PropertyModal.module.css';

interface TokenFieldProps {
  field: PropertyField;
  onChange: (id: string, value: any) => void;
  botId?: string; // ID бота для сохранения токенов
}

export const TokenField: React.FC<TokenFieldProps> = ({ field, onChange, botId }) => {
  const [platform, setPlatform] = useState(field.platform || 'telegram');
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [maskedToken, setMaskedToken] = useState('');
  
  const { validationState, validateToken, platformConfig, supportedPlatforms } = useTokenValidator({
    platform,
    debounceMs: 1000,
    autoValidate: true
  });

  const { getDecryptedToken, saveToken, getMaskedToken } = useBotData();

  // Загружаем существующий токен при монтировании
  useEffect(() => {
    const loadExistingToken = async () => {
      if (botId && platform) {
        setIsLoading(true);
        try {
          const existingToken = await getDecryptedToken(botId, platform);
          const masked = await getMaskedToken(botId, platform);
          
          if (existingToken) {
            setToken(existingToken);
            setMaskedToken(masked || '');
          }
        } catch (error) {
          console.error('Ошибка загрузки токена:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadExistingToken();
  }, [botId, platform, getDecryptedToken, getMaskedToken]);

  // Обновляем валидацию при изменении токена
  useEffect(() => {
    if (token.trim()) {
      validateToken(token);
    }
  }, [token, validateToken]);

  // Уведомляем родительский компонент об изменениях
  useEffect(() => {
    onChange(field.id, {
      platform,
      token,
      validation: validationState,
      encrypted: true // Указываем что токен будет зашифрован
    });
  }, [platform, token, validationState, field.id, onChange]);

  const handlePlatformChange = (newPlatform: string) => {
    setPlatform(newPlatform);
    // Очищаем токен при смене платформы
    setToken('');
  };

  const handleTokenChange = async (newToken: string) => {
    setToken(newToken);
    
    // Сохраняем токен если есть botId
    if (botId && newToken.trim()) {
      try {
        await saveToken(botId, platform, newToken, {
          isValid: validationState.result?.valid || false,
          botInfo: validationState.result?.botInfo
        });
        
        // Обновляем маскированную версию
        setMaskedToken(TokenEncryption.maskToken(newToken));
      } catch (error) {
        console.error('Ошибка сохранения токена:', error);
      }
    }
  };

  const getValidationIcon = () => {
    if (validationState.isValidating) {
      return <span className={styles.validationSpinner}>⏳</span>;
    }
    if (validationState.result?.valid) {
      return <span className={styles.validationSuccess}>✅</span>;
    }
    if (validationState.error) {
      return <span className={styles.validationError}>❌</span>;
    }
    return null;
  };

  const getBotInfo = () => {
    if (validationState.result?.valid && validationState.result.botInfo) {
      const botInfo = validationState.result.botInfo;
      return (
        <div className={styles.botInfo}>
          <div className={styles.botInfoTitle}>Информация о боте:</div>
          <div className={styles.botInfoDetails}>
            <div><strong>ID:</strong> {botInfo.id}</div>
            {botInfo.username && <div><strong>Username:</strong> @{botInfo.username}</div>}
            {botInfo.firstName && <div><strong>Имя:</strong> {botInfo.firstName}</div>}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={styles.tokenField}>
      <label className={styles.fieldLabel}>
        {field.label}
        {field.required && <span className={styles.required}>*</span>}
      </label>
      
      {/* Выбор платформы */}
      <div className={styles.platformSelector}>
        <label className={styles.subLabel}>Платформа:</label>
        <select 
          value={platform} 
          onChange={(e) => handlePlatformChange(e.target.value)}
          className={styles.select}
        >
          {supportedPlatforms.map(p => (
            <option key={p.type} value={p.type}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Ввод токена */}
      <div className={styles.tokenInput}>
        <label className={styles.subLabel}>Токен:</label>
        <div className={styles.inputWithValidation}>
          <input
            type="text"
            value={token}
            onChange={(e) => handleTokenChange(e.target.value)}
            placeholder={platformConfig?.placeholder || 'Введите токен'}
            className={`${styles.input} ${
              validationState.result?.valid ? styles.inputValid : 
              validationState.error ? styles.inputError : ''
            }`}
            disabled={field.disabled || isLoading}
          />
          <div className={styles.validationIcon}>
            {getValidationIcon()}
          </div>
        </div>
        
        {/* Отображение замаскированного токена */}
        {(token || maskedToken) && (
          <div className={styles.maskedToken}>
            <small>
              Маскированный токен: {maskedToken || TokenEncryption.maskToken(token)}
              {botId && <span className={styles.encryptedBadge}>🔒 Зашифрован</span>}
            </small>
          </div>
        )}
        
        {/* Помощь по формату */}
        {platformConfig && (
          <div className={styles.helpText}>
            <small>{platformConfig.helpText}</small>
          </div>
        )}
        
        {/* Ошибка валидации */}
        {validationState.error && (
          <div className={styles.errorMessage}>
            {validationState.error}
          </div>
        )}
        
        {/* Информация о боте */}
        {getBotInfo()}
      </div>
    </div>
  );
};

export default TokenField;