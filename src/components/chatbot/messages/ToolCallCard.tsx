/**
 * 工具调用卡片组件
 * 简化显示，只显示工具调用中的状态
 */

import React, { useState, useEffect } from 'react';
import type { RenderedMessage } from '@/lib/player/chatPlayer';

interface ToolCallCardProps {
  message: RenderedMessage;
}

export function ToolCallCard({ message }: ToolCallCardProps) {
  const [dotCount, setDotCount] = useState(1);
  const { isComplete } = message;

  let toolData;
  try {
    toolData = JSON.parse(message.content);
  } catch {
    // 如果解析失败，使用原始内容
    toolData = { toolName: 'unknown', args: {}, userQuery: message.content };
  }

  const { toolName } = toolData;

  // 动画点点点效果（只在未完成时显示）
  useEffect(() => {
    if (!isComplete) {
      const interval = setInterval(() => {
        setDotCount(prev => (prev % 3) + 1);
      }, 500);

      return () => clearInterval(interval);
    }
  }, [isComplete]);

  if (!isComplete) {
    return (
      <div className='flex justify-start mb-4'>
        <div className='w-full max-w-2xl'>
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <div className='flex items-center space-x-3'>
              <div className='w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center animate-spin'>
                <span className='text-white text-xs'>🔧</span>
              </div>
              <span className='text-sm font-medium text-blue-800'>调用工具中{'.'.repeat(dotCount)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 完成后显示简化的结果
  return (
    <div className='flex justify-start mb-4'>
      <div className='w-full max-w-2xl'>
        <div className='bg-green-50 border border-green-200 rounded-lg p-4'>
          <div className='flex items-center space-x-2'>
            <span className='text-lg'>✅</span>
            <span className='text-sm font-semibold text-green-800'>工具调用完成: {toolName}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
