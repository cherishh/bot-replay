/**
 * 播放器控制组件
 * 提供播放/暂停/重置/速度控制等功能
 */

import React from 'react';
import { Button } from '@/components/ui/button';

interface PlayerControlsProps {
  isPlaying: boolean;
  progress: number;
  playbackSpeed: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  currentEventIndex: number;
  totalEvents: number;
}

const SPEED_OPTIONS = [0.5, 1, 2, 4];

export function PlayerControls({
  isPlaying,
  progress,
  playbackSpeed,
  onPlay,
  onPause,
  onReset,
  onSpeedChange,
  currentEventIndex,
  totalEvents,
}: PlayerControlsProps) {
  const formatTime = (eventIndex: number, total: number) => {
    const minutes = Math.floor(eventIndex / 60);
    const seconds = eventIndex % 60;
    return `${eventIndex}/${total} 事件`;
  };

  return (
    <div className='bg-white border-t border-gray-200 p-4'>
      <div className='max-w-4xl mx-auto'>
        {/* 进度条 */}
        <div className='mb-4'>
          <div className='flex items-center justify-between text-sm text-gray-600 mb-2'>
            <span>播放进度</span>
            <span>{formatTime(currentEventIndex, totalEvents)}</span>
          </div>
          <div className='w-full bg-gray-200 rounded-full h-2'>
            <div
              className='bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out'
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* 控制按钮 */}
        <div className='flex items-center justify-between'>
          {/* 左侧：播放控制 */}
          <div className='flex items-center space-x-3'>
            {/* 播放/暂停按钮 */}
            <Button
              onClick={isPlaying ? onPause : onPlay}
              variant='default'
              size='sm'
              className='flex items-center space-x-1'
            >
              {isPlaying ? (
                <>
                  <span>⏸️</span>
                  <span>暂停</span>
                </>
              ) : (
                <>
                  <span>▶️</span>
                  <span>播放</span>
                </>
              )}
            </Button>

            {/* 重置按钮 */}
            <Button onClick={onReset} variant='outline' size='sm' className='flex items-center space-x-1'>
              <span>🔄</span>
              <span>重置</span>
            </Button>
          </div>

          {/* 中间：状态信息 */}
          <div className='flex items-center space-x-4 text-sm text-gray-600'>
            <div className='flex items-center space-x-2'>
              <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span>{isPlaying ? '播放中' : '已暂停'}</span>
            </div>

            <div className='text-gray-400'>|</div>

            <div>{Math.round(progress)}% 完成</div>
          </div>

          {/* 右侧：播放速度 */}
          <div className='flex items-center space-x-2'>
            <span className='text-sm text-gray-600'>速度:</span>
            <div className='flex items-center space-x-1'>
              {SPEED_OPTIONS.map(speed => (
                <Button
                  key={speed}
                  onClick={() => onSpeedChange(speed)}
                  variant={playbackSpeed === speed ? 'default' : 'outline'}
                  size='sm'
                  className='min-w-[3rem] text-xs'
                >
                  {speed}x
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* 额外信息 */}
        <div className='mt-3 pt-3 border-t border-gray-100'>
          <div className='flex items-center justify-between text-xs text-gray-500'>
            <div>AI对话事件回放器 | 基于类型安全的事件处理</div>
            <div>
              播放速度: {playbackSpeed}x | 事件: {currentEventIndex}/{totalEvents}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
