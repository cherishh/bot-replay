/**
 * 使用示例：如何使用聊天事件类型定义
 */

import type { ChatEventLog, ChatEvent, ReasoningEvent, MessageChunkEvent } from './chat-events';
import {
  filterEventsByType,
  getEventsByAgent,
  reconstructReasoningText,
  reconstructMessageText,
  isReasoningEvent,
  isMessageChunkEvent,
  EventType,
} from './chat-events';

// 示例：解析聊天事件日志
export function processChatEventLog(eventLog: ChatEventLog) {
  // 过滤出推理事件
  const reasoningEvents = filterEventsByType<ReasoningEvent>(eventLog, EventType.REASONING);

  // 过滤出消息块事件
  const messageChunkEvents = filterEventsByType<MessageChunkEvent>(eventLog, EventType.MESSAGE_CHUNK);

  // 获取特定代理的事件
  const systemEvents = getEventsByAgent(eventLog, 'system');

  // 重建推理文本
  if (reasoningEvents.length > 0) {
    const reasoningText = reconstructReasoningText(reasoningEvents);
    console.log('推理文本:', reasoningText);
  }

  // 重建消息文本
  if (messageChunkEvents.length > 0) {
    const messageText = reconstructMessageText(messageChunkEvents);
    console.log('消息文本:', messageText);
  }

  return {
    totalEvents: eventLog.length,
    reasoningEventsCount: reasoningEvents.length,
    messageChunkEventsCount: messageChunkEvents.length,
    systemEventsCount: systemEvents.length,
  };
}

// 示例：类型守卫的使用
export function processEvent(event: ChatEvent) {
  if (isReasoningEvent(event)) {
    // TypeScript 知道这里 event 是 ReasoningEvent 类型
    console.log('推理事件:', event.data.text_chunk);
  } else if (isMessageChunkEvent(event)) {
    // TypeScript 知道这里 event 是 MessageChunkEvent 类型
    console.log('消息块:', event.data.content);
  }
}

// 示例：从JSON文件加载事件日志
export async function loadChatEventLog(filePath: string): Promise<ChatEventLog> {
  try {
    const response = await fetch(filePath);
    const eventLog: ChatEventLog = await response.json();
    return eventLog;
  } catch (error) {
    console.error('加载事件日志失败:', error);
    throw error;
  }
}
