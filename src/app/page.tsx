'use client';

import { useState, useEffect } from 'react';
import { ChatbotPlayer } from '@/components/chatbot';
import type { ChatEventLog } from '@/lib/types';

export default function Home() {
  const [events, setEvents] = useState<ChatEventLog>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 加载聊天事件数据
  useEffect(() => {
    const loadEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch('/1.json');

        if (!response.ok) {
          throw new Error(`Failed to load events: ${response.statusText}`);
        }

        const eventData: ChatEventLog = await response.json();
        setEvents(eventData);
      } catch (err) {
        console.error('Error loading events:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  // 加载状态
  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-screen bg-gray-50'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4'></div>
          <p className='text-gray-600'>正在加载对话数据...</p>
        </div>
      </div>
    );
  }

  // 错误状态
  if (error) {
    return (
      <div className='flex items-center justify-center min-h-screen bg-gray-50'>
        <div className='text-center max-w-md'>
          <div className='text-red-500 text-4xl mb-4'>⚠️</div>
          <h2 className='text-xl font-semibold text-gray-900 mb-2'>加载失败</h2>
          <p className='text-gray-600 mb-4'>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors'
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  // 主要内容
  return (
    <div className='h-screen'>
      <ChatbotPlayer events={events} />
    </div>
  );
}
