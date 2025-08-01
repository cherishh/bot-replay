/**
 * AI对话事件系统的类型定义
 * 基于 1.json 文件中的事件日志结构
 */

// 基础事件接口，所有事件都包含这些字段
interface BaseEvent {
  event_type: string;
  agent_name: string;
  message_id: string;
  thread_id: string;
}

// 聊天开始事件的数据结构
interface ChatStartData {
  content: 'start_chat';
  options: any[];
}

// 工具调用事件的数据结构
interface ToolCallsData {
  phase: 'start';
  tool_call_id: string;
  tool_name: string;
  args: Record<string, any>;
  args_chunk: string;
  content: string;
  success: boolean;
}

// 推理事件的数据结构
interface ReasoningData {
  reasoning_id: string;
  text_chunk: string;
  index: number;
  session_started: boolean;
}

// 消息块事件的数据结构
interface MessageChunkData {
  content: string;
  message_id: string;
  thinking_time: number;
}

// 结束事件的数据结构
interface EndData {
  content: 'Stream completed';
  options: any[];
}

// 具体的事件类型定义
export interface ChatStartEvent extends BaseEvent {
  event_type: 'chat_start';
  data: ChatStartData;
}

export interface ToolCallsEvent extends BaseEvent {
  event_type: 'tool_calls';
  data: ToolCallsData;
}

export interface ReasoningEvent extends BaseEvent {
  event_type: 'reasoning';
  data: ReasoningData;
}

export interface MessageChunkEvent extends BaseEvent {
  event_type: 'message_chunk';
  data: MessageChunkData;
}

export interface EndEvent extends BaseEvent {
  event_type: 'end';
  data: EndData;
}

// 联合类型，表示所有可能的事件类型
export type ChatEvent = ChatStartEvent | ToolCallsEvent | ReasoningEvent | MessageChunkEvent | EndEvent;

// 事件类型枚举
export enum EventType {
  CHAT_START = 'chat_start',
  TOOL_CALLS = 'tool_calls',
  REASONING = 'reasoning',
  MESSAGE_CHUNK = 'message_chunk',
  END = 'end',
}

// 代理名称类型
export type AgentName = 'system' | 'coordinator' | 'super' | 'agent' | 'reporter';

// 整个聊天事件数组的类型
export type ChatEventLog = ChatEvent[];

// 类型守卫函数，用于运行时类型检查
export function isChatStartEvent(event: ChatEvent): event is ChatStartEvent {
  return event.event_type === EventType.CHAT_START;
}

export function isToolCallsEvent(event: ChatEvent): event is ToolCallsEvent {
  return event.event_type === EventType.TOOL_CALLS;
}

export function isReasoningEvent(event: ChatEvent): event is ReasoningEvent {
  return event.event_type === EventType.REASONING;
}

export function isMessageChunkEvent(event: ChatEvent): event is MessageChunkEvent {
  return event.event_type === EventType.MESSAGE_CHUNK;
}

export function isEndEvent(event: ChatEvent): event is EndEvent {
  return event.event_type === EventType.END;
}

// 工具函数：根据事件类型过滤事件
export function filterEventsByType<T extends ChatEvent>(events: ChatEvent[], type: T['event_type']): T[] {
  return events.filter(event => event.event_type === type) as T[];
}

// 工具函数：获取特定代理的事件
export function getEventsByAgent(events: ChatEvent[], agentName: AgentName): ChatEvent[] {
  return events.filter(event => event.agent_name === agentName);
}

// 工具函数：重建推理文本
export function reconstructReasoningText(events: ReasoningEvent[]): string {
  return events
    .filter(event => event.data.reasoning_id === events[0]?.data.reasoning_id)
    .sort((a, b) => a.data.index - b.data.index)
    .map(event => event.data.text_chunk)
    .join('');
}

// 工具函数：重建消息文本
export function reconstructMessageText(events: MessageChunkEvent[]): string {
  return events.map(event => event.data.content).join('');
}
