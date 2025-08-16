/**
 * Простой хук для улучшения эргономики интерфейса
 * Минимальный набор функций без избыточной сложности
 */

import { useEffect, useCallback } from 'react';

interface UseErgonomicsOptions {
  enableKeyboardShortcuts?: boolean;
  enableAutoFocus?: boolean;
}

export const useErgonomics = (options: UseErgonomicsOptions = {}) => {
  const { enableKeyboardShortcuts = true, enableAutoFocus = true } = options;

  // Простая обработка горячих клавиш
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // ESC - закрытие модалок (уже работает в PropertyModal)
    if (event.key === 'Escape') {
      const activeModal = document.querySelector('[role="dialog"]:not([hidden])');
      if (activeModal) {
        const closeButton = activeModal.querySelector('[data-close], .close-button');
        if (closeButton instanceof HTMLElement) {
          closeButton.click();
        }
      }
    }

    // Ctrl+S - сохранение
    if (event.ctrlKey && event.key === 's') {
      event.preventDefault();
      const saveButton = document.querySelector('[data-action="save"], .save-button');
      if (saveButton instanceof HTMLElement) {
        saveButton.click();
      } else {
        // Отправляем событие для компонентов
        document.dispatchEvent(new CustomEvent('save-shortcut'));
      }
    }
  }, []);

  // Настройка горячих клавиш
  useEffect(() => {
    if (enableKeyboardShortcuts) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [enableKeyboardShortcuts, handleKeyDown]);

  // Автофокус на первое поле в модалках
  useEffect(() => {
    if (enableAutoFocus) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof HTMLElement && node.getAttribute('role') === 'dialog') {
              // Фокусируемся на первом поле ввода
              const firstInput = node.querySelector('input, textarea, select, button');
              if (firstInput instanceof HTMLElement) {
                setTimeout(() => firstInput.focus(), 100);
              }
            }
          });
        });
      });

      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }
  }, [enableAutoFocus]);

  // Простые утилиты
  return {
    // Показать сообщение об ошибке
    showError: (message: string) => {
      // Используем существующую систему уведомлений или простой alert
      const notification = document.querySelector('.notification-system');
      if (notification) {
        notification.dispatchEvent(new CustomEvent('show-error', { detail: message }));
      } else {
        alert(`Ошибка: ${message}`);
      }
    },

    // Показать сообщение об успехе
    showSuccess: (message: string) => {
      const notification = document.querySelector('.notification-system');
      if (notification) {
        notification.dispatchEvent(new CustomEvent('show-success', { detail: message }));
      } else {
        console.log(`Успех: ${message}`);
      }
    },

    // Установить курсор загрузки
    setLoading: (loading: boolean) => {
      document.body.style.cursor = loading ? 'wait' : '';
    }
  };
};