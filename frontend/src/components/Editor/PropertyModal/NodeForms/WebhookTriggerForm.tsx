import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Webhook"
 * Специализированная форма для настройки webhook триггеров
 */
const WebhookTriggerForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  return (
    <div className={styles.nodeForm}>
      {/* URL для webhook */}
      <div className={styles.field}>
        <label htmlFor="url" className={styles.label}>
          URL для webhook
          <span className={styles.required}>*</span>
        </label>
        <input
          id="url"
          type="url"
          value={formData.url || ''}
          onChange={(e) => onChange('url', e.target.value)}
          placeholder="https://your-bot.com/webhook/endpoint"
          className={styles.input}
          disabled={disabled}
          required
        />
        <div className={styles.description}>
          URL, на который будут приходить webhook запросы
        </div>
      </div>

      {/* Секретный ключ */}
      <div className={styles.field}>
        <label htmlFor="secret" className={styles.label}>
          Секретный ключ
        </label>
        <input
          id="secret"
          type="password"
          value={formData.secret || ''}
          onChange={(e) => onChange('secret', e.target.value)}
          placeholder="Секретный ключ для валидации"
          className={styles.input}
          disabled={disabled}
        />
        <div className={styles.description}>
          Секретный ключ для проверки подлинности webhook запросов
        </div>
      </div>

      {/* Проверять подпись */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.validateSignature || false}
            onChange={(e) => onChange('validateSignature', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Проверять подпись webhook
          </span>
        </label>
        <div className={styles.description}>
          Проверять цифровую подпись входящих webhook запросов
        </div>
      </div>

      {/* Алгоритм подписи */}
      {formData.validateSignature && (
        <div className={styles.field}>
          <label htmlFor="signatureAlgorithm" className={styles.label}>
            Алгоритм подписи
          </label>
          <select
            id="signatureAlgorithm"
            value={formData.signatureAlgorithm || 'sha256'}
            onChange={(e) => onChange('signatureAlgorithm', e.target.value)}
            className={styles.select}
            disabled={disabled}
          >
            <option value="sha1">SHA-1</option>
            <option value="sha256">SHA-256</option>
            <option value="sha512">SHA-512</option>
            <option value="md5">MD5</option>
          </select>
          <div className={styles.description}>
            Алгоритм хеширования для проверки подписи
          </div>
        </div>
      )}

      {/* Заголовок с подписью */}
      {formData.validateSignature && (
        <div className={styles.field}>
          <label htmlFor="signatureHeader" className={styles.label}>
            Заголовок с подписью
          </label>
          <input
            id="signatureHeader"
            type="text"
            value={formData.signatureHeader || 'X-Hub-Signature-256'}
            onChange={(e) => onChange('signatureHeader', e.target.value)}
            placeholder="X-Hub-Signature-256"
            className={styles.input}
            disabled={disabled}
          />
          <div className={styles.description}>
            Название HTTP заголовка, содержащего подпись
          </div>
        </div>
      )}

      {/* Разрешенные IP адреса */}
      <div className={styles.field}>
        <label htmlFor="allowedIPs" className={styles.label}>
          Разрешенные IP адреса
        </label>
        <textarea
          id="allowedIPs"
          value={formData.allowedIPs || ''}
          onChange={(e) => onChange('allowedIPs', e.target.value)}
          placeholder="192.168.1.1&#10;10.0.0.0/8&#10;github.com"
          className={styles.textarea}
          disabled={disabled}
          rows={3}
        />
        <div className={styles.description}>
          Список IP адресов или доменов, с которых разрешены webhook запросы (по одному на строку)
        </div>
      </div>

      {/* Таймаут обработки */}
      <div className={styles.field}>
        <label htmlFor="timeout" className={styles.label}>
          Таймаут обработки (секунды)
        </label>
        <input
          id="timeout"
          type="number"
          min="1"
          max="300"
          value={formData.timeout || 30}
          onChange={(e) => onChange('timeout', parseInt(e.target.value) || 30)}
          className={styles.input}
          disabled={disabled}
        />
        <div className={styles.description}>
          Максимальное время обработки webhook запроса (от 1 до 300 секунд)
        </div>
      </div>

      {/* Логировать запросы */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.logRequests !== false} // по умолчанию true
            onChange={(e) => onChange('logRequests', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Логировать webhook запросы
          </span>
        </label>
        <div className={styles.description}>
          Записывать информацию о входящих webhook запросах в лог
        </div>
      </div>

      {/* Автоматический ответ */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.autoResponse !== false} // по умолчанию true
            onChange={(e) => onChange('autoResponse', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Автоматический ответ
          </span>
        </label>
        <div className={styles.description}>
          Автоматически отвечать на webhook запросы статусом 200 OK
        </div>
      </div>

      {/* Код ответа */}
      {formData.autoResponse !== false && (
        <div className={styles.field}>
          <label htmlFor="responseCode" className={styles.label}>
            Код ответа
          </label>
          <select
            id="responseCode"
            value={formData.responseCode || 200}
            onChange={(e) => onChange('responseCode', parseInt(e.target.value))}
            className={styles.select}
            disabled={disabled}
          >
            <option value={200}>200 OK</option>
            <option value={201}>201 Created</option>
            <option value={202}>202 Accepted</option>
            <option value={204}>204 No Content</option>
          </select>
          <div className={styles.description}>
            HTTP код ответа для успешно обработанных webhook запросов
          </div>
        </div>
      )}

      {/* Пример webhook URL */}
      {formData.url && (
        <div className={styles.field}>
          <label className={styles.label}>Пример настройки</label>
          <div className={styles.webhookExample}>
            <div className={styles.exampleCase}>
              <strong>URL:</strong> {formData.url}
              {formData.secret && (
                <>
                  <br />
                  <strong>Секрет:</strong> {"*".repeat(formData.secret.length)}
                </>
              )}
              {formData.validateSignature && (
                <>
                  <br />
                  <strong>Подпись:</strong> {formData.signatureAlgorithm?.toUpperCase()} в заголовке {formData.signatureHeader}
                </>
              )}
              {formData.allowedIPs && (
                <>
                  <br />
                  <strong>Разрешенные IP:</strong> {formData.allowedIPs.split('\n').length} адресов
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebhookTriggerForm;