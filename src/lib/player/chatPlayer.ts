/**
 * 聊天事件播放器核心逻辑
 * 利用我们定义的类型系统确保类型安全
 */

import type {
  ChatEventLog,
  ChatEvent,
  ReasoningEvent,
  MessageChunkEvent,
  ToolCallsEvent,
  ChatStartEvent,
  EndEvent,
} from '@/lib/types';
import {
  isReasoningEvent,
  isMessageChunkEvent,
  isToolCallsEvent,
  isChatStartEvent,
  isEndEvent,
  EventType,
} from '@/lib/types';

// 渲染消息的类型定义
export interface RenderedMessage {
  id: string;
  type: 'user' | 'ai' | 'reasoning' | 'tool_call' | 'status';
  content: string;
  isComplete: boolean;
  timestamp: number;
  metadata?: Record<string, any>;
}

// 播放器状态类型
export interface PlayerState {
  isPlaying: boolean;
  currentEventIndex: number;
  events: ChatEvent[];
  renderedMessages: RenderedMessage[];
  playbackSpeed: number;
  currentReasoningText: string;
  currentMessageText: string;
  currentReasoningId: string | null;
  progress: number; // 0-100
}

// 播放器控制类型
export type PlayerAction =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'SET_SPEED'; speed: number }
  | { type: 'NEXT_EVENT' }
  | { type: 'UPDATE_REASONING'; text: string }
  | { type: 'UPDATE_CURRENT_MESSAGE'; text: string }
  | { type: 'ADD_MESSAGE'; message: RenderedMessage }
  | { type: 'UPDATE_MESSAGE'; messageId: string; message: RenderedMessage }
  | { type: 'COMPLETE_MESSAGE'; messageId: string };

// 播放器状态reducer
export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'PLAY':
      return { ...state, isPlaying: true };

    case 'PAUSE':
      return { ...state, isPlaying: false };

    case 'RESET':
      return {
        ...state,
        isPlaying: false,
        currentEventIndex: 0,
        renderedMessages: [],
        currentReasoningText: '',
        currentMessageText: '',
        currentReasoningId: null,
        progress: 0,
      };

    case 'SET_SPEED':
      return { ...state, playbackSpeed: action.speed };

    case 'NEXT_EVENT':
      const nextIndex = Math.min(state.currentEventIndex + 1, state.events.length);
      const progress = (nextIndex / state.events.length) * 100;
      return {
        ...state,
        currentEventIndex: nextIndex,
        progress,
        isPlaying: nextIndex < state.events.length ? state.isPlaying : false,
      };

    case 'UPDATE_REASONING':
      return { ...state, currentReasoningText: action.text };

    case 'UPDATE_CURRENT_MESSAGE':
      return { ...state, currentMessageText: action.text };

    case 'ADD_MESSAGE':
      return {
        ...state,
        renderedMessages: [...state.renderedMessages, action.message],
      };

    case 'UPDATE_MESSAGE':
      return {
        ...state,
        renderedMessages: state.renderedMessages.map(msg => (msg.id === action.messageId ? action.message : msg)),
      };

    case 'COMPLETE_MESSAGE':
      return {
        ...state,
        renderedMessages: state.renderedMessages.map(msg =>
          msg.id === action.messageId ? { ...msg, isComplete: true } : msg
        ),
      };

    default:
      return state;
  }
}

// 事件处理器类
export class ChatEventProcessor {
  private reasoningTexts: Map<string, string> = new Map();
  private messageTexts: Map<string, string> = new Map();
  private currentReasoningId: string | null = null;
  private currentMessageId: string | null = null;

  // 处理单个事件，利用类型守卫确保类型安全
  processEvent(event: ChatEvent): RenderedMessage | null {
    // 利用我们定义的类型守卫函数进行类型检查
    if (isChatStartEvent(event)) {
      return this.processChatStart(event);
    } else if (isToolCallsEvent(event)) {
      return this.processToolCall(event);
    } else if (isReasoningEvent(event)) {
      return this.processReasoning(event);
    } else if (isMessageChunkEvent(event)) {
      return this.processMessageChunk(event);
    } else if (isEndEvent(event)) {
      return this.processEnd(event);
    }

    return null;
  }

  private processChatStart(event: ChatStartEvent): RenderedMessage {
    return {
      id: `chat_start_${event.message_id}`,
      type: 'status',
      content: '🚀 开始对话',
      isComplete: true,
      timestamp: Date.now(),
      metadata: { event_type: event.event_type },
    };
  }

  private processToolCall(event: ToolCallsEvent): RenderedMessage {
    const { tool_name, args } = event.data;

    // 如果args中有query，我们可以将其作为用户消息
    let userQuery = '';
    if (args.query && typeof args.query === 'string') {
      userQuery = args.query;
    }

    return {
      id: `tool_call_${event.data.tool_call_id}`,
      type: 'tool_call',
      content: JSON.stringify({
        toolName: tool_name,
        args,
        userQuery,
      }),
      isComplete: false, // 工具调用开始时为未完成状态
      timestamp: Date.now(),
      metadata: {
        event_type: event.event_type,
        tool_name,
        user_query: userQuery,
      },
    };
  }

  private processReasoning(event: ReasoningEvent): RenderedMessage | null {
    const { reasoning_id, text_chunk, index } = event.data;

    // 如果这是新的reasoning_id，表示之前的推理完成了
    const isNewReasoning = this.currentReasoningId !== reasoning_id;
    this.currentReasoningId = reasoning_id;

    // 累积推理文本
    const currentText = this.reasoningTexts.get(reasoning_id) || '';
    const newText = currentText + text_chunk;
    this.reasoningTexts.set(reasoning_id, newText);

    return {
      id: `reasoning_${reasoning_id}`,
      type: 'reasoning',
      content: newText,
      isComplete: false, // 推理过程可能还在继续
      timestamp: Date.now(),
      metadata: {
        event_type: event.event_type,
        reasoning_id,
        index,
        isNewReasoning,
      },
    };
  }

  private processMessageChunk(event: MessageChunkEvent): RenderedMessage | null {
    const { content, thinking_time } = event.data;
    const messageId = event.message_id || 'default_message';

    // 如果这是新的message_id，表示之前的消息完成了
    const isNewMessage = this.currentMessageId !== messageId;
    this.currentMessageId = messageId;

    // 累积消息文本
    const currentText = this.messageTexts.get(messageId) || '';
    const newText = currentText + content;
    this.messageTexts.set(messageId, newText);

    return {
      id: `message_${messageId}`,
      type: 'ai',
      content: newText,
      isComplete: false, // 消息可能还在继续
      timestamp: Date.now(),
      metadata: {
        event_type: event.event_type,
        thinking_time,
        isNewMessage,
      },
    };
  }

  private processEnd(event: EndEvent): RenderedMessage {
    return {
      id: `end_${event.message_id}`,
      type: 'status',
      content: '✅ 对话结束',
      isComplete: true,
      timestamp: Date.now(),
      metadata: { event_type: event.event_type },
    };
  }

  // 重置处理器状态
  reset(): void {
    this.reasoningTexts.clear();
    this.messageTexts.clear();
    this.currentReasoningId = null;
    this.currentMessageId = null;
  }
}

// 播放器配置
export interface PlayerConfig {
  autoStart?: boolean;
  defaultSpeed?: number;
  typingDelay?: number; // 打字延迟（毫秒）
}

// 创建初始播放器状态
export function createInitialPlayerState(events: ChatEventLog, config: PlayerConfig = {}): PlayerState {
  return {
    isPlaying: config.autoStart || false,
    currentEventIndex: 0,
    events,
    renderedMessages: [],
    playbackSpeed: config.defaultSpeed || 1,
    currentReasoningText: '',
    currentMessageText: '',
    currentReasoningId: null,
    progress: 0,
  };
}
