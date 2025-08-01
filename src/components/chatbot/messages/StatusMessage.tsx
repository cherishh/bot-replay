/**
 * 状态消息组件
 * 用于显示聊天开始、结束等状态信息
 */

import React from 'react';
import type { RenderedMessage } from '@/lib/player/chatPlayer';

interface StatusMessageProps {
  message: RenderedMessage;
}

export function StatusMessage({ message }: StatusMessageProps) {
  const { content } = message;

  return (
    <div className='flex justify-center mb-4'>
      <div className='px-4 py-2 bg-gray-200 text-gray-600 rounded-full text-sm'>
        <span>{content}</span>
      </div>
    </div>
  );
}
