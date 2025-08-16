
// Пример использования расширенного StartNode с токенами

import React from 'react';
import { StartNode } from './components/Editor/CustomNodes/StartNode';

const ExampleStartNode = () => {
  const nodeData = {
    label: 'Мой бот',
    description: 'Стартовый узел с настроенным токеном',
    platform: 'telegram',
    token: 'YOUR_BOT_TOKEN_HERE',
    tokenValidation: {
      isValidating: false,
      isValid: true,
      botInfo: {
        id: 123456789,
        username: 'my_awesome_bot',
        firstName: 'My Awesome Bot'
      }
    }
  };

  return (
    <StartNode 
      data={nodeData}
      selected={false}
    />
  );
};

// Пример конфигурации полей для PropertyModal
const startNodeFields = [
  {
    key: 'label',
    label: 'Название узла',
    type: 'text',
    required: true
  },
  {
    key: 'description',
    label: 'Описание',
    type: 'textarea'
  },
  {
    key: 'botConfig',
    label: 'Конфигурация бота',
    type: 'token',
    platform: 'telegram',
    required: true
  }
];

export { ExampleStartNode, startNodeFields };
