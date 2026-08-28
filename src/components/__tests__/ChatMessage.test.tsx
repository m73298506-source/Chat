import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ChatMessage } from '../ChatMessage';
import { Message } from '../../hooks/useChatManager';

describe('ChatMessage', () => {
  it('renders user message correctly', () => {
    const message: Message = {
      id: '1',
      role: 'user',
      content: 'Hello Gemini!',
      timestamp: Date.now(),
    };

    render(
      <ChatMessage
        message={message}
        isLastAssistantMessage={false}
        theme="dark"
      />
    );

    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Hello Gemini!')).toBeInTheDocument();
  });

  it('renders assistant message correctly', () => {
    const message: Message = {
      id: '2',
      role: 'assistant',
      content: 'Hello! How can I assist you today?',
      timestamp: Date.now(),
    };

    render(
      <ChatMessage
        message={message}
        isLastAssistantMessage={true}
        theme="dark"
      />
    );

    expect(screen.getByText('Gemini AI')).toBeInTheDocument();
    expect(screen.getByText('Hello! How can I assist you today?')).toBeInTheDocument();
  });
});
