import React, { Suspense, lazy } from 'react';

/**
 * Компонент загрузки для Lazy компонентов
 */
const LoadingSpinner: React.FC<{ message?: string }> = ({ 
  message = "Загрузка..." 
}) => (
  <div className="loading-spinner-container">
    <div className="loading-spinner">
      <div className="spinner-icon">🤖</div>
      <div className="spinner-text">{message}</div>
      <div className="spinner-animation">
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
      </div>
    </div>
  </div>
);

/**
 * Lazy загружаемые компоненты для редактора ботов
 */

// Основной редактор ботов
export const BotEditor = lazy(() => 
  import('./BotEditor/BotEditor').then(module => ({
    default: module.BotEditor
  }))
);

// Панель управления ботами
export const BotDashboard = lazy(() => 
  import('./Dashboard/BotDashboard').then(module => ({
    default: module.BotDashboard
  }))
);

// Настройки ботов
export const BotSettings = lazy(() => 
  import('./Settings/BotSettings').then(module => ({
    default: module.BotSettings
  }))
);

// Визуальный редактор узлов
export const VisualNodeEditor = lazy(() => 
  import('./VisualEditor/VisualNodeEditor').then(module => ({
    default: module.VisualNodeEditor
  }))
);

// Редактор интерактивных меню
export const InteractiveMenuEditor = lazy(() => 
  import('./MenuEditor/InteractiveMenuEditor').then(module => ({
    default: module.InteractiveMenuEditor
  }))
);

// Компонент для тестирования ботов
export const BotTester = lazy(() => 
  import('./Testing/BotTester').then(module => ({
    default: module.BotTester
  }))
);

// Аналитика и статистика
export const BotAnalytics = lazy(() => 
  import('./Analytics/BotAnalytics').then(module => ({
    default: module.BotAnalytics
  }))
);

// Управление шаблонами
export const TemplateManager = lazy(() => 
  import('./Templates/TemplateManager').then(module => ({
    default: module.TemplateManager
  }))
);

/**
 * HOC для оборачивания компонентов в Suspense с кастомным загрузчиком
 */
export function withLazyLoading<P extends object>(
  LazyComponent: React.LazyExoticComponent<React.ComponentType<P>>,
  loadingMessage?: string,
  LoadingComponent?: React.ComponentType
) {
  return function WrappedLazyComponent(props: P) {
    const FallbackComponent = LoadingComponent || LoadingSpinner;
    
    return (
      <Suspense fallback={<FallbackComponent message={loadingMessage} />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

/**
 * Предварительно обернутые компоненты с Suspense
 */
export const LazyBotEditor = withLazyLoading(
  BotEditor, 
  "Загрузка редактора ботов..."
);

export const LazyBotDashboard = withLazyLoading(
  BotDashboard, 
  "Загрузка панели управления..."
);

export const LazyBotSettings = withLazyLoading(
  BotSettings, 
  "Загрузка настроек..."
);

export const LazyVisualNodeEditor = withLazyLoading(
  VisualNodeEditor, 
  "Загрузка визуального редактора..."
);

export const LazyInteractiveMenuEditor = withLazyLoading(
  InteractiveMenuEditor, 
  "Загрузка редактора меню..."
);

export const LazyBotTester = withLazyLoading(
  BotTester, 
  "Загрузка тестера ботов..."
);

export const LazyBotAnalytics = withLazyLoading(
  BotAnalytics, 
  "Загрузка аналитики..."
);

export const LazyTemplateManager = withLazyLoading(
  TemplateManager, 
  "Загрузка менеджера шаблонов..."
);

/**
 * Хук для предзагрузки компонентов
 */
export function useLazyPreload() {
  const preloadBotEditor = React.useCallback(() => {
    import('./BotEditor/BotEditor');
  }, []);

  const preloadBotDashboard = React.useCallback(() => {
    import('./Dashboard/BotDashboard');
  }, []);

  const preloadBotSettings = React.useCallback(() => {
    import('./Settings/BotSettings');
  }, []);

  const preloadVisualNodeEditor = React.useCallback(() => {
    import('./VisualEditor/VisualNodeEditor');
  }, []);

  const preloadInteractiveMenuEditor = React.useCallback(() => {
    import('./MenuEditor/InteractiveMenuEditor');
  }, []);

  const preloadBotTester = React.useCallback(() => {
    import('./Testing/BotTester');
  }, []);

  const preloadBotAnalytics = React.useCallback(() => {
    import('./Analytics/BotAnalytics');
  }, []);

  const preloadTemplateManager = React.useCallback(() => {
    import('./Templates/TemplateManager');
  }, []);

  const preloadAll = React.useCallback(() => {
    preloadBotEditor();
    preloadBotDashboard();
    preloadBotSettings();
    preloadVisualNodeEditor();
    preloadInteractiveMenuEditor();
    preloadBotTester();
    preloadBotAnalytics();
    preloadTemplateManager();
  }, [
    preloadBotEditor,
    preloadBotDashboard,
    preloadBotSettings,
    preloadVisualNodeEditor,
    preloadInteractiveMenuEditor,
    preloadBotTester,
    preloadBotAnalytics,
    preloadTemplateManager
  ]);

  return {
    preloadBotEditor,
    preloadBotDashboard,
    preloadBotSettings,
    preloadVisualNodeEditor,
    preloadInteractiveMenuEditor,
    preloadBotTester,
    preloadBotAnalytics,
    preloadTemplateManager,
    preloadAll
  };
}

/**
 * Компонент для автоматической предзагрузки при наведении
 */
export const PreloadOnHover: React.FC<{
  children: React.ReactNode;
  preloadFunction: () => void;
  delay?: number;
}> = ({ children, preloadFunction, delay = 100 }) => {
  const timeoutRef = React.useRef<NodeJS.Timeout>();

  const handleMouseEnter = React.useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      preloadFunction();
    }, delay);
  }, [preloadFunction, delay]);

  const handleMouseLeave = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};

/**
 * Компонент для отображения прогресса загрузки
 */
export const LazyLoadingProgress: React.FC<{
  isLoading: boolean;
  progress?: number;
  message?: string;
}> = ({ isLoading, progress, message = "Загрузка компонента..." }) => {
  if (!isLoading) return null;

  return (
    <div className="lazy-loading-progress">
      <div className="progress-content">
        <div className="progress-icon">⏳</div>
        <div className="progress-message">{message}</div>
        {progress !== undefined && (
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            />
            <span className="progress-text">{Math.round(progress)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Хук для отслеживания состояния загрузки lazy компонентов
 */
export function useLazyLoadingState() {
  const [loadingStates, setLoadingStates] = React.useState<Record<string, boolean>>({});

  const setLoading = React.useCallback((componentName: string, isLoading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [componentName]: isLoading
    }));
  }, []);

  const isLoading = React.useCallback((componentName: string) => {
    return loadingStates[componentName] || false;
  }, [loadingStates]);

  const isAnyLoading = React.useMemo(() => {
    return Object.values(loadingStates).some(Boolean);
  }, [loadingStates]);

  return {
    setLoading,
    isLoading,
    isAnyLoading,
    loadingStates
  };
}