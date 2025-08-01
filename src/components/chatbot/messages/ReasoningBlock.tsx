/**
 * 推理块组件
 * 用于显示AI的推理过程
 */

import React from 'react';
import type { RenderedMessage } from '@/lib/player/chatPlayer';

interface ReasoningBlockProps {
  message: RenderedMessage;
}

export function ReasoningBlock({ message }: ReasoningBlockProps) {
  const { content, isComplete } = message;

  return (
    <div className='flex justify-start mb-4'>
      <div className='w-full max-w-2xl'>
        <div className='bg-gray-50 border-l-4 border-gray-300 p-4 rounded-r-lg'>
          {/* 推理标题 */}
          <div className='flex items-center space-x-2 mb-2'>
            <span className='text-lg'>💭</span>
            <span className='text-sm font-medium text-gray-600'>{isComplete ? '推理过程' : '推理中...'}</span>
            {!isComplete && (
              <div className='flex space-x-1'>
                <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'></div>
                <div
                  className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'
                  style={{ animationDelay: '0.1s' }}
                ></div>
                <div
                  className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'
                  style={{ animationDelay: '0.2s' }}
                ></div>
              </div>
            )}
          </div>

          {/* 推理内容 */}
          <div className='text-sm text-gray-700 font-mono'>
            <p className='whitespace-pre-wrap'>{content}</p>

            {/* 推理中的光标 */}
            {!isComplete && <span className='inline-block w-2 h-4 bg-gray-500 animate-pulse ml-1'>|</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
