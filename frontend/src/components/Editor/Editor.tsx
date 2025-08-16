import React, { useState, useCallback, useEffect, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Node, Edge } from 'reactflow';

import { useApp } from '../../context/AppContext';
import { useSaveStatus } from '../../hooks/useSaveStatus';
import { useNotifications } from '../Notifications/NotificationSystem';
import { useSaveOperation } from '../../hooks/useAsyncOperation';
import { InlineSpinner } from '../LoadingSpinner/LoadingSpinner';
import { SchemaValidator } from '../../utils/SchemaValidator';
import DataAdapter from './ModuleIntegration/DataAdapter';
import styles from './Editor.module.css';

// Ленивая загрузка IntegratedEditor для оптимизации
const IntegratedEditor = React.lazy(() => import('./ModuleIntegration/IntegratedEditor'));

// Компонент Error Boundary для IntegratedEditor
class IntegratedEditorErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('IntegratedEditor Error:', error, errorInfo);
    // Здесь можно добавить отправку ошибки в систему мониторинга
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.errorFallback}>
          <h3>Произошла ошибка в редакторе</h3>
          <p>Попробуйте перезагрузить страницу. Если проблема повторится, обратитесь к администратору.</p>
          <button 
            onClick={() => window.location.reload()}
            className={styles.reloadButton}
          >
            Перезагрузить страницу
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const Editor: React.FC = () => {
  const { botId } = useParams<{ botId?: string }>();
  const { state, fetchBot } = useApp();
  const { saveStatus, saveMessage, saveBot } = useSaveStatus();
  const { showError, showWarning, showSuccess } = useNotifications();
  const { isLoading: isSaving, save } = useSaveOperation();
  
  // Состояние для IntegratedEditor
  const [initialNodes, setInitialNodes] = useState<Node[]>([]);
  const [initialEdges, setInitialEdges] = useState<Edge[]>([]);
  const [currentNodes, setCurrentNodes] = useState<Node[]>([]);
  const [currentEdges, setCurrentEdges] = useState<Edge[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Загружаем бота при монтировании компонента
  useEffect(() => {
    if (botId) {
      fetchBot(botId);
    }
  }, [botId, fetchBot]);

  // Обработка загрузки данных бота с использованием DataAdapter
  useEffect(() => {
    if (state.currentBot?.configuration && !isDataLoaded) {
      try {
        console.log('Загрузка данных бота:', state.currentBot.name);
        
        // Проверяем и исправляем поврежденные данные
        const { repairedData, repairs } = DataAdapter.repairBotData(state.currentBot.configuration);
        
        if (repairs.length > 0) {
          console.log('Исправлены данные бота:', repairs);
          showWarning('Данные исправлены', `Автоматически исправлено ${repairs.length} проблем в данных бота`);
        }

        // Мигрируем данные если необходимо
        const { migratedData, migrations } = DataAdapter.migrateBotData(repairedData);
        
        if (migrations.length > 0) {
          console.log('Мигрированы данные бота:', migrations);
          showSuccess('Данные обновлены', `Данные бота обновлены до новой версии (${migrations.length} изменений)`);
        }

        // Валидируем данные
        const validation = DataAdapter.validateBotData(migratedData);
        if (!validation.isValid) {
          console.error('Ошибки валидации:', validation.errors);
          showError('Ошибки в данных', validation.errors.join('\n'));
          return;
        }

        // Конвертируем в формат IntegratedEditor
        const { nodes, edges } = DataAdapter.convertToIntegratedFormat(migratedData);
        
        // Применяем данные модулей если есть
        const moduleData = (state.currentBot.configuration as any).moduleData;
        const { nodes: finalNodes, edges: finalEdges } = DataAdapter.applyModuleData(nodes, edges, moduleData);
        
        setInitialNodes(finalNodes);
        setInitialEdges(finalEdges);
        setCurrentNodes(finalNodes);
        setCurrentEdges(finalEdges);
        setIsDataLoaded(true);
        
        console.log(`Загружена схема бота: ${finalNodes.length} узлов, ${finalEdges.length} стрелок`);
        
      } catch (error) {
        console.error('Ошибка при загрузке схемы бота:', error);
        showError('Ошибка загрузки', 'Не удалось загрузить схему бота. Проверьте консоль для деталей.');
      }
    }
  }, [state.currentBot, isDataLoaded, showError, showWarning, showSuccess]);

  // Обработчики для IntegratedEditor
  const handleNodesChange = useCallback((nodes: Node[]) => {
    setCurrentNodes(nodes);
  }, []);

  const handleEdgesChange = useCallback((edges: Edge[]) => {
    setCurrentEdges(edges);
  }, []);

  const handleSave = useCallback(async (data?: any) => {
    if (!botId) {
      showError('Ошибка сохранения', 'Не указан идентификатор бота');
      return;
    }

    try {
      // Используем текущие данные из IntegratedEditor или переданные данные
      const nodesToSave = data?.nodes || currentNodes;
      const edgesToSave = data?.edges || currentEdges;

      // Валидируем схему перед сохранением
      const validator = new SchemaValidator(nodesToSave, edgesToSave);
      const validation = validator.validate();

      if (!validation.isValid) {
        const errorMessages = validation.errors.map((e: any) => `• ${e.message}`).join('\n');
        showError('Ошибки в схеме бота', errorMessages);
        return;
      }

      // Показываем предупреждения, но позволяем сохранить
      if (validation.warnings.length > 0) {
        const warningMessages = validation.warnings.map((w: any) => `• ${w.message}`).join('\n');
        showWarning('Предупреждения в схеме', warningMessages);
      }

      // Извлекаем данные модулей
      const moduleData = DataAdapter.extractModuleData(nodesToSave, edgesToSave, data?.colorZones);

      // Конвертируем обратно в формат приложения
      const botConfiguration = DataAdapter.convertFromIntegratedFormat(
        nodesToSave,
        edgesToSave,
        moduleData
      );

      // Проверяем совместимость с системой выполнения
      const compatibility = DataAdapter.validateRuntimeCompatibility(botConfiguration);
      if (!compatibility.isCompatible) {
        console.warn('Проблемы совместимости:', compatibility.issues);
        showWarning('Предупреждения совместимости', compatibility.issues.join('\n'));
      }

      const botData = {
        id: botId,
        name: state.currentBot?.name || 'Обновленный бот',
        description: state.currentBot?.description || 'Создан в модульном редакторе',
        status: state.currentBot?.status || 'draft' as const,
        configuration: {
          ...botConfiguration,
          variables: state.currentBot?.configuration?.variables || {},
          settings: state.currentBot?.configuration?.settings || {}
        }
      };

      // Сохраняем бота
      await save(
        () => saveBot(botId, botData),
        {
          onSuccess: () => {
            showSuccess('Успешно сохранено', 'Бот сохранен с использованием модульного редактора');
            console.log(`Бот ${botId} сохранен успешно`);
          },
          onError: (error: any) => {
            console.error('Ошибка сохранения:', error);
          }
        }
      );

    } catch (error) {
      console.error('Ошибка при сохранении:', error);
      showError('Ошибка сохранения', 'Произошла ошибка при сохранении бота');
    }
  }, [botId, currentNodes, currentEdges, state.currentBot, save, saveBot, showError, showWarning, showSuccess]);

  return (
    <div className={styles.editor}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to="/" className={styles.backButton}>
            ← Назад
          </Link>
          <h1>{botId ? 'Редактор бота' : 'Новый бот'}</h1>
        </div>
        <div className={styles.headerRight}>
          <button 
            onClick={() => handleSave()}
            className={`${styles.saveButton} ${isSaving ? styles.saving : styles[saveStatus]}`}
            disabled={isSaving || saveStatus === 'saving'}
          >
            {isSaving && (
              <>
                <InlineSpinner size="small" />
                <span style={{ marginLeft: '8px' }}>Сохранение...</span>
              </>
            )}
            {!isSaving && saveStatus === 'saved' && '✅ Сохранено'}
            {!isSaving && saveStatus === 'error' && '❌ Ошибка'}
            {!isSaving && saveStatus === 'idle' && '💾 Сохранить'}
          </button>
          {saveMessage && !isSaving && (
            <span className={`${styles.saveMessage} ${styles[saveStatus]}`}>
              {saveMessage}
            </span>
          )}
        </div>
      </header>

      <div className={styles.editorContent}>
        {!isDataLoaded ? (
          <div className={styles.loadingContainer}>
            <InlineSpinner size="medium" />
            <p>Загрузка модульного редактора...</p>
          </div>
        ) : (
          <IntegratedEditorErrorBoundary>
            <Suspense fallback={
              <div className={styles.loadingContainer}>
                <InlineSpinner size="medium" />
                <p>Инициализация IntegratedEditor...</p>
              </div>
            }>
              <IntegratedEditor
                initialNodes={initialNodes}
                initialEdges={initialEdges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onSave={handleSave}
                className={styles.integratedEditor}
              />
            </Suspense>
          </IntegratedEditorErrorBoundary>
        )}
      </div>
    </div>
  );
};

export default Editor;