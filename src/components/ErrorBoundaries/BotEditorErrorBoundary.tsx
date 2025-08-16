import React, { Component, ErrorInfo, ReactNode } from 'react';

interface BotEditorErrorBoundaryProps {
  children: ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface BotEditorErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary для перехвата ошибок в редакторе ботов
 * Предотвращает крах всего приложения при ошибках в компонентах редактора
 */
export class BotEditorErrorBoundary extends Component<
  BotEditorErrorBoundaryProps,
  BotEditorErrorBoundaryState
> {
  constructor(props: BotEditorErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<BotEditorErrorBoundaryState> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo
    });

    // Логирование ошибки
    console.error('BotEditorErrorBoundary перехватил ошибку:', error, errorInfo);

    // Вызов пользовательского обработчика ошибок
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Отправка ошибки в систему мониторинга (например, Sentry)
    this.reportError(error, errorInfo);
  }

  /**
   * Отправка ошибки в систему мониторинга
   */
  private reportError(error: Error, errorInfo: ErrorInfo) {
    try {
      // Здесь можно интегрировать с системой мониторинга ошибок
      const errorReport = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      };

      // Пример отправки в API
      fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(errorReport)
      }).catch(err => {
        console.error('Не удалось отправить отчет об ошибке:', err);
      });
    } catch (reportingError) {
      console.error('Ошибка при отправке отчета об ошибке:', reportingError);
    }
  }

  /**
   * Сброс состояния ошибки
   */
  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      // Если передан кастомный компонент fallback
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return (
          <FallbackComponent 
            error={this.state.error!} 
            resetError={this.resetError} 
          />
        );
      }

      // Стандартный fallback UI
      return (
        <div className="error-boundary-container">
          <div className="error-boundary-content">
            <div className="error-icon">⚠️</div>
            <h2 className="error-title">
              Произошла ошибка в редакторе ботов
            </h2>
            <p className="error-description">
              К сожалению, произошла непредвиденная ошибка. 
              Мы уже получили уведомление об этой проблеме.
            </p>
            
            <div className="error-actions">
              <button 
                className="btn btn-primary"
                onClick={this.resetError}
              >
                🔄 Попробовать снова
              </button>
              
              <button 
                className="btn btn-secondary"
                onClick={() => window.location.reload()}
              >
                🔃 Перезагрузить страницу
              </button>
            </div>

            {/* Детали ошибки в режиме разработки */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="error-details">
                <summary>Детали ошибки (только для разработки)</summary>
                <div className="error-stack">
                  <h4>Сообщение об ошибке:</h4>
                  <pre>{this.state.error.message}</pre>
                  
                  <h4>Stack trace:</h4>
                  <pre>{this.state.error.stack}</pre>
                  
                  {this.state.errorInfo && (
                    <>
                      <h4>Component stack:</h4>
                      <pre>{this.state.errorInfo.componentStack}</pre>
                    </>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Компонент для отображения ошибок с возможностью кастомизации
 */
export const BotEditorErrorFallback: React.FC<{
  error: Error;
  resetError: () => void;
  title?: string;
  description?: string;
}> = ({ 
  error, 
  resetError, 
  title = "Ошибка в редакторе ботов",
  description = "Произошла ошибка при работе с редактором. Попробуйте обновить страницу или обратитесь в поддержку."
}) => {
  return (
    <div className="bot-editor-error-fallback">
      <div className="error-content">
        <div className="error-icon">🤖❌</div>
        <h3>{title}</h3>
        <p>{description}</p>
        
        <div className="error-actions">
          <button 
            className="btn btn-primary"
            onClick={resetError}
          >
            Попробовать снова
          </button>
          
          <button 
            className="btn btn-outline"
            onClick={() => {
              // Очистка локального хранилища редактора
              localStorage.removeItem('bot-editor-state');
              window.location.reload();
            }}
          >
            Сбросить и перезагрузить
          </button>
        </div>
        
        <details className="error-technical-details">
          <summary>Техническая информация</summary>
          <div className="error-info">
            <p><strong>Ошибка:</strong> {error.message}</p>
            <p><strong>Время:</strong> {new Date().toLocaleString()}</p>
            {process.env.NODE_ENV === 'development' && (
              <pre className="error-stack">{error.stack}</pre>
            )}
          </div>
        </details>
      </div>
    </div>
  );
};

/**
 * HOC для оборачивания компонентов в Error Boundary
 */
export function withBotEditorErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<BotEditorErrorBoundaryProps, 'children'>
) {
  return function WrappedComponent(props: P) {
    return (
      <BotEditorErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </BotEditorErrorBoundary>
    );
  };
}

/**
 * Хук для обработки ошибок в функциональных компонентах
 */
export function useBotEditorErrorHandler() {
  const handleError = React.useCallback((error: Error, context?: string) => {
    console.error(`Ошибка в редакторе ботов${context ? ` (${context})` : ''}:`, error);
    
    // Отправка ошибки в систему мониторинга
    fetch('/api/errors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
        url: window.location.href
      })
    }).catch(err => {
      console.error('Не удалось отправить отчет об ошибке:', err);
    });
  }, []);

  return { handleError };
}