# 聊天事件类型定义

本目录包含了基于 `1.json` 文件中AI对话事件日志的TypeScript类型定义。

## 文件说明

- `chat-events.ts` - 主要的类型定义文件
- `usage-example.ts` - 使用示例和工具函数
- `index.ts` - 导出索引文件

## 主要类型

### 事件类型
- `ChatStartEvent` - 聊天开始事件
- `ToolCallsEvent` - 工具调用事件
- `ReasoningEvent` - AI推理过程事件
- `MessageChunkEvent` - 消息块事件（流式输出）
- `EndEvent` - 会话结束事件

### 联合类型
- `ChatEvent` - 所有事件类型的联合
- `ChatEventLog` - 完整的事件日志数组类型

## 使用方法

```typescript
import { ChatEventLog, filterEventsByType, EventType } from '@/lib/types';

// 加载事件日志
const eventLog: ChatEventLog = await loadChatEventLog('./1.json');

// 过滤特定类型的事件
const reasoningEvents = filterEventsByType(eventLog, EventType.REASONING);
```

## 特性

- ✅ 完整的TypeScript类型安全
- ✅ 类型守卫函数
- ✅ 工具函数（文本重建、事件过滤等）
- ✅ 详细的类型注释
- ✅ 使用示例