import React from 'react';

/**
 * Утилиты для оптимизации производительности React приложения
 */

/**
 * Интерфейс для конфигурации дебаунса
 */
interface DebounceConfig {
  delay: number;
  immediate?: boolean;
}

/**
 * Хук для дебаунса значений
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Хук для дебаунса функций
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  config: DebounceConfig
): T {
  const { delay, immediate = false } = config;
  const timeoutRef = React.useRef<NodeJS.Timeout>();
  const callbackRef = React.useRef(callback);
  
  // Обновляем ссылку на callback при изменении
  React.useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = React.useCallback(
    (...args: Parameters<T>) => {
      const callNow = immediate && !timeoutRef.current;
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = undefined;
        if (!immediate) {
          callbackRef.current(...args);
        }
      }, delay);
      
      if (callNow) {
        callbackRef.current(...args);
      }
    },
    [delay, immediate]
  ) as T;

  // Очистка таймера при размонтировании
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}

/**
 * Хук для троттлинга функций
 */
export function useThrottledCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const lastRun = React.useRef(Date.now());
  const callbackRef = React.useRef(callback);
  
  React.useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const throttledCallback = React.useCallback(
    (...args: Parameters<T>) => {
      if (Date.now() - lastRun.current >= delay) {
        callbackRef.current(...args);
        lastRun.current = Date.now();
      }
    },
    [delay]
  ) as T;

  return throttledCallback;
}

/**
 * Хук для мемоизации вычислений с глубоким сравнением
 */
export function useDeepMemo<T>(
  factory: () => T,
  deps: React.DependencyList
): T {
  const ref = React.useRef<{ deps: React.DependencyList; value: T }>();
  
  if (!ref.current || !deepEqual(ref.current.deps, deps)) {
    ref.current = {
      deps,
      value: factory()
    };
  }
  
  return ref.current.value;
}

/**
 * Глубокое сравнение объектов
 */
function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  
  if (a == null || b == null) return false;
  
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    
    if (keysA.length !== keysB.length) return false;
    
    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!deepEqual(a[key], b[key])) return false;
    }
    return true;
  }
  
  return false;
}

/**
 * Хук для отслеживания предыдущего значения
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = React.useRef<T>();
  
  React.useEffect(() => {
    ref.current = value;
  });
  
  return ref.current;
}

/**
 * Хук для отслеживания изменений значения
 */
export function useChanged<T>(value: T): boolean {
  const previous = usePrevious(value);
  return previous !== undefined && !deepEqual(previous, value);
}

/**
 * Хук для ленивой инициализации состояния
 */
export function useLazyState<T>(
  initializer: () => T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = React.useState<T>(initializer);
  return [state, setState];
}

/**
 * Хук для стабильной ссылки на функцию
 */
export function useStableCallback<T extends (...args: any[]) => any>(
  callback: T
): T {
  const callbackRef = React.useRef(callback);
  
  React.useEffect(() => {
    callbackRef.current = callback;
  });
  
  const stableCallback = React.useCallback(
    (...args: Parameters<T>) => callbackRef.current(...args),
    []
  ) as T;
  
  return stableCallback;
}

/**
 * Хук для отслеживания монтирования компонента
 */
export function useIsMounted(): React.MutableRefObject<boolean> {
  const isMountedRef = React.useRef(false);
  
  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  return isMountedRef;
}

/**
 * Хук для безопасного setState (только если компонент смонтирован)
 */
export function useSafeState<T>(
  initialState: T | (() => T)
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = React.useState(initialState);
  const isMountedRef = useIsMounted();
  
  const safeSetState = React.useCallback(
    (value: React.SetStateAction<T>) => {
      if (isMountedRef.current) {
        setState(value);
      }
    },
    [isMountedRef]
  );
  
  return [state, safeSetState];
}

/**
 * Хук для отслеживания производительности рендеринга
 */
export function useRenderPerformance(componentName: string) {
  const renderCount = React.useRef(0);
  const lastRenderTime = React.useRef(Date.now());
  
  React.useEffect(() => {
    renderCount.current += 1;
    const currentTime = Date.now();
    const timeSinceLastRender = currentTime - lastRenderTime.current;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(
        `[Performance] ${componentName} - Render #${renderCount.current}, ` +
        `Time since last render: ${timeSinceLastRender}ms`
      );
    }
    
    lastRenderTime.current = currentTime;
  });
  
  return {
    renderCount: renderCount.current,
    lastRenderTime: lastRenderTime.current
  };
}

/**
 * Хук для мемоизации селекторов
 */
export function useSelector<TState, TSelected>(
  selector: (state: TState) => TSelected,
  state: TState,
  equalityFn: (a: TSelected, b: TSelected) => boolean = Object.is
): TSelected {
  const selectedRef = React.useRef<TSelected>();
  const selectorRef = React.useRef(selector);
  
  React.useEffect(() => {
    selectorRef.current = selector;
  });
  
  const selected = selectorRef.current(state);
  
  if (selectedRef.current === undefined || !equalityFn(selectedRef.current, selected)) {
    selectedRef.current = selected;
  }
  
  return selectedRef.current;
}

/**
 * Утилита для создания мемоизированного компонента с кастомным сравнением
 */
export function createMemoComponent<P extends object>(
  Component: React.ComponentType<P>,
  areEqual?: (prevProps: P, nextProps: P) => boolean
): React.MemoExoticComponent<React.ComponentType<P>> {
  return React.memo(Component, areEqual);
}

/**
 * Хук для отслеживания размера элемента
 */
export function useElementSize<T extends HTMLElement = HTMLDivElement>(): [
  React.RefObject<T>,
  { width: number; height: number }
] {
  const ref = React.useRef<T>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  
  React.useEffect(() => {
    if (!ref.current) return;
    
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setSize({ width, height });
      }
    });
    
    resizeObserver.observe(ref.current);
    
    return () => {
      resizeObserver.disconnect();
    };
  }, []);
  
  return [ref, size];
}

/**
 * Хук для отслеживания видимости элемента
 */
export function useIntersectionObserver<T extends HTMLElement = HTMLDivElement>(
  options: IntersectionObserverInit = {}
): [React.RefObject<T>, boolean] {
  const ref = React.useRef<T>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  
  React.useEffect(() => {
    if (!ref.current) return;
    
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, options);
    
    observer.observe(ref.current);
    
    return () => {
      observer.disconnect();
    };
  }, [options]);
  
  return [ref, isVisible];
}

/**
 * Хук для виртуализации списков
 */
export function useVirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  overscan = 5
}: {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}) {
  const [scrollTop, setScrollTop] = React.useState(0);
  
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );
  
  const visibleItems = React.useMemo(() => {
    return items.slice(startIndex, endIndex + 1).map((item, index) => ({
      item,
      index: startIndex + index
    }));
  }, [items, startIndex, endIndex]);
  
  const totalHeight = items.length * itemHeight;
  const offsetY = startIndex * itemHeight;
  
  return {
    visibleItems,
    totalHeight,
    offsetY,
    setScrollTop
  };
}

/**
 * Утилита для измерения производительности функций
 */
export function measurePerformance<T extends (...args: any[]) => any>(
  fn: T,
  label?: string
): T {
  return ((...args: Parameters<T>) => {
    const start = performance.now();
    const result = fn(...args);
    const end = performance.now();
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${label || fn.name}: ${end - start}ms`);
    }
    
    return result;
  }) as T;
}

/**
 * Хук для отслеживания FPS
 */
export function useFPS() {
  const [fps, setFps] = React.useState(0);
  const frameCount = React.useRef(0);
  const lastTime = React.useRef(Date.now());
  
  React.useEffect(() => {
    let animationId: number;
    
    const updateFPS = () => {
      frameCount.current++;
      const currentTime = Date.now();
      
      if (currentTime - lastTime.current >= 1000) {
        setFps(frameCount.current);
        frameCount.current = 0;
        lastTime.current = currentTime;
      }
      
      animationId = requestAnimationFrame(updateFPS);
    };
    
    animationId = requestAnimationFrame(updateFPS);
    
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);
  
  return fps;
}