/**
 * 聊天播放器的React Hook
 * 管理播放状态和事件处理
 */

import { useReducer, useCallback, useEffect, useRef } from 'react';
import type { ChatEventLog } from '@/lib/types';
import {
  PlayerState,
  PlayerAction,
  PlayerConfig,
  RenderedMessage,
  ChatEventProcessor,
  playerReducer,
  createInitialPlayerState,
} from '@/lib/player/chatPlayer';

export interface UseChatPlayerReturn {
  state: PlayerState;
  play: () => void;
  pause: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  isPlaying: boolean;
  progress: number;
  renderedMessages: RenderedMessage[];
}

export function useChatPlayer(events: ChatEventLog, config: PlayerConfig = {}): UseChatPlayerReturn {
  const [state, dispatch] = useReducer(playerReducer, createInitialPlayerState(events, config));

  const processorRef = useRef(new ChatEventProcessor());
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 计算播放延迟时间
  const getPlaybackDelay = useCallback(
    (currentEvent?: any) => {
      const baseDelay = config.typingDelay || 100; // 基础延迟100ms

      // 如果是工具调用事件，使用1秒延迟
      if (currentEvent && currentEvent.event_type === 'tool_calls') {
        return 1000 / state.playbackSpeed; // 1秒工具调用等待时间
      }

      return baseDelay / state.playbackSpeed;
    },
    [state.playbackSpeed, config.typingDelay]
  );

  // 播放下一个事件
  const playNextEvent = useCallback(() => {
    if (state.currentEventIndex >= state.events.length) {
      // 播放结束，完成所有未完成的消息
      state.renderedMessages.forEach(msg => {
        if (!msg.isComplete && (msg.type === 'reasoning' || msg.type === 'ai')) {
          dispatch({ type: 'COMPLETE_MESSAGE', messageId: msg.id });
        }
      });
      dispatch({ type: 'PAUSE' });
      return;
    }

    const currentEvent = state.events[state.currentEventIndex];
    if (!currentEvent) {
      dispatch({ type: 'PAUSE' });
      return;
    }

    // 使用事件处理器处理当前事件
    const renderedMessage = processorRef.current.processEvent(currentEvent);

    if (renderedMessage) {
      // 检查是否已存在相同ID的消息（用于更新reasoning和message_chunk）
      const existingMessageIndex = state.renderedMessages.findIndex(msg => msg.id === renderedMessage.id);

      // 完成之前未完成的工具调用（当处理非工具调用事件时）
      const prevToolCallMessage = state.renderedMessages.find(msg => msg.type === 'tool_call' && !msg.isComplete);
      if (prevToolCallMessage && renderedMessage.type !== 'tool_call') {
        dispatch({ type: 'COMPLETE_MESSAGE', messageId: prevToolCallMessage.id });
      }

      // 如果这是新的推理或消息，先完成之前的
      if (renderedMessage.metadata?.isNewReasoning && existingMessageIndex < 0) {
        // 完成之前的推理消息
        const prevReasoningMessage = state.renderedMessages.find(msg => msg.type === 'reasoning' && !msg.isComplete);
        if (prevReasoningMessage) {
          dispatch({ type: 'COMPLETE_MESSAGE', messageId: prevReasoningMessage.id });
        }
      }

      if (renderedMessage.metadata?.isNewMessage && existingMessageIndex < 0) {
        // 完成之前的AI消息
        const prevAIMessage = state.renderedMessages.find(msg => msg.type === 'ai' && !msg.isComplete);
        if (prevAIMessage) {
          dispatch({ type: 'COMPLETE_MESSAGE', messageId: prevAIMessage.id });
        }
      }

      if (existingMessageIndex >= 0) {
        // 更新现有消息 - 这是关键修复！
        dispatch({
          type: 'UPDATE_MESSAGE',
          messageId: renderedMessage.id,
          message: { ...renderedMessage, isComplete: false },
        });
      } else {
        // 添加新消息
        dispatch({ type: 'ADD_MESSAGE', message: renderedMessage });
      }
    }

    // 移动到下一个事件
    dispatch({ type: 'NEXT_EVENT' });

    // 如果还在播放状态，安排下一个事件
    if (state.isPlaying && state.currentEventIndex + 1 < state.events.length) {
      const delay = getPlaybackDelay(currentEvent);
      timeoutRef.current = setTimeout(playNextEvent, delay);
    }
  }, [state, getPlaybackDelay]);

  // 播放控制函数
  const play = useCallback(() => {
    if (state.currentEventIndex >= state.events.length) {
      // 如果已经播放完成，重置后再播放
      dispatch({ type: 'RESET' });
    }
    dispatch({ type: 'PLAY' });
  }, [state.currentEventIndex, state.events.length]);

  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
    processorRef.current.reset();
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const setSpeed = useCallback((speed: number) => {
    dispatch({ type: 'SET_SPEED', speed });
  }, []);

  // 监听播放状态变化
  useEffect(() => {
    if (state.isPlaying && state.currentEventIndex < state.events.length) {
      const currentEvent = state.events[state.currentEventIndex];
      const delay = getPlaybackDelay(currentEvent);
      timeoutRef.current = setTimeout(playNextEvent, delay);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [state.isPlaying, state.currentEventIndex, state.events, playNextEvent, getPlaybackDelay]);

  // 清理effect
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    state,
    play,
    pause,
    reset,
    setSpeed,
    isPlaying: state.isPlaying,
    progress: state.progress,
    renderedMessages: state.renderedMessages,
  };
}
