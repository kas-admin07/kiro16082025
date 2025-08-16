interface NodeCategoryInfo {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const NODE_CATEGORIES: NodeCategoryInfo[] = [
  {
    id: 'triggers',
    name: 'СТАРТ И ТРИГГЕРЫ',
    icon: '🚀',
    description: 'Узлы для запуска и обработки событий'
  },
  {
    id: 'messages',
    name: 'СООБЩЕНИЯ И ИНТЕРФЕЙС',
    icon: '💬',
    description: 'Узлы для отправки сообщений и создания интерфейса'
  },
  {
    id: 'actions',
    name: 'ДЕЙСТВИЯ',
    icon: '⚡',
    description: 'Узлы для выполнения действий'
  },
  {
    id: 'conditions',
    name: 'ЛОГИКА И УСЛОВИЯ',
    icon: '🔀',
    description: 'Узлы для проверки условий и ветвления логики'
  },
  {
    id: 'data',
    name: 'ДАННЫЕ И ИНТЕГРАЦИИ',
    icon: '💾',
    description: 'Узлы для работы с данными и внешними сервисами'
  },
  {
    id: 'integrations',
    name: 'ИНТЕГРАЦИИ',
    icon: '🔗',
    description: 'Узлы для интеграции с внешними сервисами'
  },
  {
    id: 'special',
    name: 'СПЕЦИАЛЬНЫЕ',
    icon: '⭐',
    description: 'Специальные узлы и расширенная функциональность'
  }
];

// NODE_DEFINITIONS удален - теперь используется только useNodeDictionary