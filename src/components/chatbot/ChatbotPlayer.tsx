/**
 * 聊天机器人播放器主组件
 * 集成所有子组件，提供完整的对话回放功能
 */

'use client';

import React from 'react';
import { MessageArea } from './MessageArea';
import { PlayerControls } from './PlayerControls';
import { useChatPlayer } from '@/hooks/useChatPlayer';
import type { ChatEventLog } from '@/lib/types';

interface ChatbotPlayerProps {
  events: ChatEventLog;
  className?: string;
}

export function ChatbotPlayer({ events, className = '' }: ChatbotPlayerProps) {
  const { state, play, pause, reset, setSpeed, isPlaying, progress, renderedMessages } = useChatPlayer(events, {
    autoStart: false,
    defaultSpeed: 1,
    typingDelay: 100,
  });

  return (
    <div className={`flex flex-col h-screen bg-gray-50 ${className}`}>
      {/* 头部 */}
      <header className='bg-white border-b border-gray-200 p-4'>
        <div className='max-w-4xl mx-auto'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-xl font-semibold text-gray-900'>🤖 AI对话回放器</h1>
              <p className='text-sm text-gray-600 mt-1'>基于类型安全的事件回放系统</p>
            </div>

            <div className='flex items-center space-x-4 text-sm text-gray-600'>
              <div className='flex items-center space-x-2'>
                <span>总事件:</span>
                <span className='font-medium'>{events.length}</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span>已处理:</span>
                <span className='font-medium'>{state.currentEventIndex}</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span>消息数:</span>
                <span className='font-medium'>{renderedMessages.length}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 消息显示区域 */}
      <MessageArea messages={renderedMessages} />

      {/* 播放控制栏 */}
      <PlayerControls
        isPlaying={isPlaying}
        progress={progress}
        playbackSpeed={state.playbackSpeed}
        onPlay={play}
        onPause={pause}
        onReset={reset}
        onSpeedChange={setSpeed}
        currentEventIndex={state.currentEventIndex}
        totalEvents={events.length}
      />
    </div>
  );
}
