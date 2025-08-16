import React, { useState } from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "HTTP запрос"
 * Специализированная форма для настройки HTTP запросов к внешним API
 */
const HttpRequestForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  const [headerKey, setHeaderKey] = useState('');
  const [headerValue, setHeaderValue] = useState('');
  const [paramKey, setParamKey] = useState('');
  const [paramValue, setParamValue] = useState('');

  const httpMethods = [
    { value: 'GET', label: 'GET', description: 'Получение данных' },
    { value: 'POST', label: 'POST', description: 'Отправка данных' },
    { value: 'PUT', label: 'PUT', description: 'Обновление данных' },
    { value: 'PATCH', label: 'PATCH', description: 'Частичное обновление' },
    { value: 'DELETE', label: 'DELETE', description: 'Удаление данных' },
    { value: 'HEAD', label: 'HEAD', description: 'Получение заголовков' }
  ];

  // Удалено неиспользуемое contentTypes

  // Добавить заголовок
  const addHeader = () => {
    if (!headerKey.trim() || !headerValue.trim()) return;
    
    const currentHeaders = formData.headers || {};
    const newHeaders = { ...currentHeaders, [headerKey.trim()]: headerValue.trim() };
    onChange('headers', newHeaders);
    setHeaderKey('');
    setHeaderValue('');
  };

  // Удалить заголовок
  const removeHeader = (key: string) => {
    const currentHeaders = formData.headers || {};
    const newHeaders = { ...currentHeaders };
    delete newHeaders[key];
    onChange('headers', newHeaders);
  };

  // Добавить параметр
  const addParam = () => {
    if (!paramKey.trim() || !paramValue.trim()) return;
    
    const currentParams = formData.queryParams || {};
    const newParams = { ...currentParams, [paramKey.trim()]: paramValue.trim() };
    onChange('queryParams', newParams);
    setParamKey('');
    setParamValue('');
  };

  // Удалить параметр
  const removeParam = (key: string) => {
    const currentParams = formData.queryParams || {};
    const newParams = { ...currentParams };
    delete newParams[key];
    onChange('queryParams', newParams);
  };

  return (
    <div className={styles.nodeForm}>
      {/* URL */}
      <div className={styles.field}>
        <label htmlFor="url" className={styles.label}>
          URL
          <span className={styles.required}>*</span>
        </label>
        <input
          id="url"
          type="url"
          value={formData.url || ''}
          onChange={(e) => onChange('url', e.target.value)}
          placeholder="https://api.example.com/endpoint"
          className={styles.input}
          disabled={disabled}
          required
        />
        <div className={styles.description}>
          Полный URL для HTTP запроса
        </div>
      </div>

      {/* HTTP метод */}
      <div className={styles.field}>
        <label htmlFor="method" className={styles.label}>
          HTTP метод
        </label>
        <select
          id="method"
          value={formData.method || 'GET'}
          onChange={(e) => onChange('method', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          {httpMethods.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label} - {method.description}
            </option>
          ))}
        </select>
      </div>

      {/* Данные для отправки (POST/PUT/PATCH) */}
      {['POST', 'PUT', 'PATCH'].includes(formData.method || 'GET') && (
        <div className={styles.field}>
          <label htmlFor="data" className={styles.label}>
            Данные для отправки
          </label>
          <textarea
            id="data"
            value={formData.data || ''}
            onChange={(e) => onChange('data', e.target.value)}
            placeholder='{"key": "value"}'
            className={styles.textarea}
            disabled={disabled}
            rows={4}
          />
          <div className={styles.description}>
            JSON данные для отправки в теле запроса
          </div>
        </div>
      )}

      {/* Заголовки */}
      <div className={styles.field}>
        <label className={styles.label}>HTTP заголовки</label>
        
        {/* Добавление заголовка */}
        <div className={styles.headerInput}>
          <input
            type="text"
            value={headerKey}
            onChange={(e) => setHeaderKey(e.target.value)}
            placeholder="Название заголовка"
            className={styles.input}
            disabled={disabled}
          />
          <input
            type="text"
            value={headerValue}
            onChange={(e) => setHeaderValue(e.target.value)}
            placeholder="Значение заголовка"
            className={styles.input}
            disabled={disabled}
          />
          <button
            type="button"
            onClick={addHeader}
            className={styles.addButton}
            disabled={disabled || !headerKey.trim() || !headerValue.trim()}
          >
            Добавить
          </button>
        </div>

        {/* Быстрые заголовки */}
        <div className={styles.quickHeaders}>
          <label className={styles.quickHeadersLabel}>Быстрые заголовки:</label>
          <div className={styles.quickHeaderButtons}>
            <button
              type="button"
              onClick={() => {
                setHeaderKey('Content-Type');
                setHeaderValue('application/json');
              }}
              className={styles.quickButton}
              disabled={disabled}
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => {
                setHeaderKey('Authorization');
                setHeaderValue('Bearer ');
              }}
              className={styles.quickButton}
              disabled={disabled}
            >
              Bearer Token
            </button>
            <button
              type="button"
              onClick={() => {
                setHeaderKey('User-Agent');
                setHeaderValue('Bot-Constructor/1.0');
              }}
              className={styles.quickButton}
              disabled={disabled}
            >
              User-Agent
            </button>
          </div>
        </div>

        {/* Список заголовков */}
        <div className={styles.headersList}>
          {Object.entries(formData.headers || {}).map(([key, value]) => (
            <div key={key} className={styles.headerItem}>
              <span className={styles.headerKey}>{key}:</span>
              <span className={styles.headerValue}>{value as string}</span>
              <button
                type="button"
                onClick={() => removeHeader(key)}
                className={styles.removeButton}
                disabled={disabled}
                title="Удалить заголовок"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Query параметры */}
      <div className={styles.field}>
        <label className={styles.label}>Query параметры</label>
        
        {/* Добавление параметра */}
        <div className={styles.paramInput}>
          <input
            type="text"
            value={paramKey}
            onChange={(e) => setParamKey(e.target.value)}
            placeholder="Название параметра"
            className={styles.input}
            disabled={disabled}
          />
          <input
            type="text"
            value={paramValue}
            onChange={(e) => setParamValue(e.target.value)}
            placeholder="Значение параметра"
            className={styles.input}
            disabled={disabled}
          />
          <button
            type="button"
            onClick={addParam}
            className={styles.addButton}
            disabled={disabled || !paramKey.trim() || !paramValue.trim()}
          >
            Добавить
          </button>
        </div>

        {/* Список параметров */}
        <div className={styles.paramsList}>
          {Object.entries(formData.queryParams || {}).map(([key, value]) => (
            <div key={key} className={styles.paramItem}>
              <span className={styles.paramKey}>{key}=</span>
              <span className={styles.paramValue}>{value as string}</span>
              <button
                type="button"
                onClick={() => removeParam(key)}
                className={styles.removeButton}
                disabled={disabled}
                title="Удалить параметр"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Таймаут */}
      <div className={styles.field}>
        <label htmlFor="timeout" className={styles.label}>
          Таймаут (миллисекунды)
        </label>
        <input
          id="timeout"
          type="number"
          min="1000"
          max="60000"
          value={formData.timeout || 10000}
          onChange={(e) => onChange('timeout', parseInt(e.target.value) || 10000)}
          className={styles.input}
          disabled={disabled}
        />
        <div className={styles.description}>
          Максимальное время ожидания ответа (от 1000 до 60000 мс)
        </div>
      </div>

      {/* Следовать редиректам */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.followRedirects !== false} // по умолчанию true
            onChange={(e) => onChange('followRedirects', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Следовать редиректам
          </span>
        </label>
        <div className={styles.description}>
          Автоматически переходить по редиректам (301, 302)
        </div>
      </div>

      {/* Проверять SSL сертификат */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.validateSSL !== false} // по умолчанию true
            onChange={(e) => onChange('validateSSL', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Проверять SSL сертификат
          </span>
        </label>
        <div className={styles.description}>
          Проверять действительность SSL сертификата (рекомендуется)
        </div>
      </div>

      {/* Сохранить ответ в контекст */}
      <div className={styles.field}>
        <label htmlFor="responseKey" className={styles.label}>
          Ключ для ответа в контексте
        </label>
        <input
          id="responseKey"
          type="text"
          value={formData.responseKey || 'httpResponse'}
          onChange={(e) => onChange('responseKey', e.target.value)}
          placeholder="httpResponse"
          className={styles.input}
          disabled={disabled}
        />
        <div className={styles.description}>
          Ключ для сохранения ответа API в контексте выполнения
        </div>
      </div>

      {/* Предпросмотр запроса */}
      {formData.url && (
        <div className={styles.field}>
          <label className={styles.label}>Предпросмотр запроса</label>
          <div className={styles.requestPreview}>
            <div className={styles.previewLine}>
              <strong>{formData.method || 'GET'}</strong> {formData.url}
              {Object.keys(formData.queryParams || {}).length > 0 && (
                <span className={styles.queryString}>
                  ?{Object.entries(formData.queryParams || {}).map(([k, v]) => `${k}=${v}`).join('&')}
                </span>
              )}
            </div>
            {Object.keys(formData.headers || {}).length > 0 && (
              <div className={styles.previewHeaders}>
                <strong>Заголовки:</strong>
                {Object.entries(formData.headers || {}).map(([k, v]) => (
                  <div key={k} className={styles.previewHeader}>
                    {k}: {v as string}
                  </div>
                ))}
              </div>
            )}
            {formData.data && ['POST', 'PUT', 'PATCH'].includes(formData.method || 'GET') && (
              <div className={styles.previewBody}>
                <strong>Тело запроса:</strong>
                <pre className={styles.previewData}>{formData.data}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HttpRequestForm;