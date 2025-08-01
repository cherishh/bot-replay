/**
 * 用户消息组件
 * 用于显示从工具调用中提取的用户查询
 */

import React from 'react';
import type { RenderedMessage } from '@/lib/player/chatPlayer';

interface UserMessageProps {
  message: RenderedMessage;
}

export function UserMessage({ message }: UserMessageProps) {
  // 从工具调用消息的metadata中提取用户查询
  const userQuery = message.metadata?.user_query || message.content;

  if (!userQuery) {
    return null;
  }

  return (
    <div className='flex justify-end mb-4'>
      <div className='max-w-xs lg:max-w-md px-4 py-2 bg-blue-500 text-white rounded-lg rounded-br-none'>
        <p className='text-sm'>{userQuery}</p>
      </div>
    </div>
  );
}
