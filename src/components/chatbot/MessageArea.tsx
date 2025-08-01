/**
 * 消息显示区域组件
 * 根据消息类型渲染对应的组件
 */

import React, { useEffect, useRef } from 'react';
import { UserMessage } from './messages/UserMessage';
import { AIMessage } from './messages/AIMessage';
import { ReasoningBlock } from './messages/ReasoningBlock';
import { ToolCallCard } from './messages/ToolCallCard';
import { StatusMessage } from './messages/StatusMessage';
import type { RenderedMessage } from '@/lib/player/chatPlayer';

interface MessageAreaProps {
  messages: RenderedMessage[];
}

export function MessageArea({ messages }: MessageAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 渲染消息组件，利用类型安全确保正确的组件匹配
  const renderMessage = (message: RenderedMessage) => {
    const { id, type } = message;

    switch (type) {
      case 'user':
        return <UserMessage key={id} message={message} />;

      case 'ai':
        return <AIMessage key={id} message={message} />;

      case 'reasoning':
        return <ReasoningBlock key={id} message={message} />;

      case 'tool_call':
        return <ToolCallCard key={id} message={message} />;

      case 'status':
        return <StatusMessage key={id} message={message} />;

      default:
        // 类型安全：这里不应该到达，但提供回退
        console.warn('Unknown message type:', type);
        return (
          <div key={id} className='text-center text-gray-500 text-sm mb-2'>
            未知消息类型: {type}
          </div>
        );
    }
  };

  return (
    <div className='flex-1 overflow-y-auto p-4 space-y-4'>
      {/* 消息列表 */}
      <div className='max-w-4xl mx-auto'>
        {messages.length === 0 ? (
          <div className='text-center text-gray-500 mt-8'>
            <div className='text-4xl mb-4'>🤖</div>
            <p>点击播放按钮开始回放对话...</p>
          </div>
        ) : (
          messages.map(renderMessage)
        )}

        {/* 滚动锚点 */}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
