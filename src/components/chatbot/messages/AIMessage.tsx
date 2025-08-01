/**
 * AI消息组件
 * 用于显示AI的回复，支持Markdown渲染和流式输出效果
 */

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { RenderedMessage } from '@/lib/player/chatPlayer';

interface AIMessageProps {
  message: RenderedMessage;
}

export function AIMessage({ message }: AIMessageProps) {
  const { content, isComplete } = message;

  return (
    <div className='flex justify-start mb-4'>
      <div className='flex items-start space-x-2'>
        {/* AI头像 */}
        <div className='w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0'>
          <span className='text-white text-sm'>🤖</span>
        </div>

        {/* 消息内容 */}
        <div className='max-w-xs lg:max-w-3xl px-4 py-3 bg-gray-100 text-gray-800 rounded-lg rounded-bl-none'>
          <div className='prose prose-sm max-w-none'>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // 自定义代码块样式
                code: ({ node, inline, className, children, ...props }: any) => {
                  if (inline) {
                    return (
                      <code className='px-1 py-0.5 bg-gray-200 text-gray-800 rounded text-xs font-mono' {...props}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <pre className='bg-gray-100 border border-gray-300 text-gray-800 p-3 rounded-md overflow-x-auto'>
                      <code className='font-mono text-sm' {...props}>
                        {children}
                      </code>
                    </pre>
                  );
                },
                // 自定义链接样式
                a: ({ node, children, ...props }: any) => (
                  <a
                    className='text-blue-600 hover:text-blue-800 underline'
                    target='_blank'
                    rel='noopener noreferrer'
                    {...props}
                  >
                    {children}
                  </a>
                ),
                // 自定义表格样式
                table: ({ node, children, ...props }: any) => (
                  <div className='overflow-x-auto'>
                    <table className='min-w-full border border-gray-300 rounded-md' {...props}>
                      {children}
                    </table>
                  </div>
                ),
                th: ({ node, children, ...props }: any) => (
                  <th className='px-3 py-2 bg-gray-50 border border-gray-300 font-semibold text-left' {...props}>
                    {children}
                  </th>
                ),
                td: ({ node, children, ...props }: any) => (
                  <td className='px-3 py-2 border border-gray-300' {...props}>
                    {children}
                  </td>
                ),
                // 自定义列表样式
                ul: ({ node, children, ...props }: any) => (
                  <ul className='list-disc list-inside space-y-1' {...props}>
                    {children}
                  </ul>
                ),
                ol: ({ node, children, ...props }: any) => (
                  <ol className='list-decimal list-inside space-y-1' {...props}>
                    {children}
                  </ol>
                ),
                // 自定义标题样式
                h1: ({ node, children, ...props }: any) => (
                  <h1 className='text-lg font-bold mt-4 mb-2' {...props}>
                    {children}
                  </h1>
                ),
                h2: ({ node, children, ...props }: any) => (
                  <h2 className='text-base font-bold mt-3 mb-2' {...props}>
                    {children}
                  </h2>
                ),
                h3: ({ node, children, ...props }: any) => (
                  <h3 className='text-sm font-bold mt-2 mb-1' {...props}>
                    {children}
                  </h3>
                ),
                // 自定义段落样式
                p: ({ node, children, ...props }: any) => (
                  <p className='mb-2 leading-relaxed' {...props}>
                    {children}
                  </p>
                ),
                // 自定义引用样式
                blockquote: ({ node, children, ...props }: any) => (
                  <blockquote className='border-l-4 border-gray-300 pl-3 py-1 bg-gray-50 italic' {...props}>
                    {children}
                  </blockquote>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>

          {/* 打字中指示器 */}
          {!isComplete && <span className='inline-block w-2 h-4 bg-gray-400 animate-pulse ml-1'>|</span>}
        </div>
      </div>
    </div>
  );
}
