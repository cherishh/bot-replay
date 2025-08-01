/**
 * 推理块组件
 * 用于显示AI的推理过程，支持Markdown渲染
 */

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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
          <div className='text-sm text-gray-700'>
            <div className='prose prose-sm max-w-none'>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // 自定义代码块样式
                  code: ({ node, inline, className, children, ...props }: any) => {
                    if (inline) {
                      return (
                        <code className='px-1 py-0.5 bg-gray-200 text-gray-700 rounded text-xs font-mono' {...props}>
                          {children}
                        </code>
                      );
                    }
                    return (
                      <pre className='bg-gray-200 border border-gray-300 text-gray-700 p-3 rounded-md overflow-x-auto'>
                        <code className='font-mono text-xs' {...props}>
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
                      <table className='min-w-full border border-gray-300 rounded-md text-xs' {...props}>
                        {children}
                      </table>
                    </div>
                  ),
                  th: ({ node, children, ...props }: any) => (
                    <th
                      className='px-2 py-1 bg-gray-100 border border-gray-300 font-semibold text-left text-xs'
                      {...props}
                    >
                      {children}
                    </th>
                  ),
                  td: ({ node, children, ...props }: any) => (
                    <td className='px-2 py-1 border border-gray-300 text-xs' {...props}>
                      {children}
                    </td>
                  ),
                  // 自定义列表样式
                  ul: ({ node, children, ...props }: any) => (
                    <ul className='list-disc list-inside space-y-1 text-sm' {...props}>
                      {children}
                    </ul>
                  ),
                  ol: ({ node, children, ...props }: any) => (
                    <ol className='list-decimal list-inside space-y-1 text-sm' {...props}>
                      {children}
                    </ol>
                  ),
                  // 自定义标题样式
                  h1: ({ node, children, ...props }: any) => (
                    <h1 className='text-base font-bold mt-3 mb-2' {...props}>
                      {children}
                    </h1>
                  ),
                  h2: ({ node, children, ...props }: any) => (
                    <h2 className='text-sm font-bold mt-2 mb-1' {...props}>
                      {children}
                    </h2>
                  ),
                  h3: ({ node, children, ...props }: any) => (
                    <h3 className='text-xs font-bold mt-2 mb-1' {...props}>
                      {children}
                    </h3>
                  ),
                  // 自定义段落样式
                  p: ({ node, children, ...props }: any) => (
                    <p className='mb-2 leading-relaxed text-sm' {...props}>
                      {children}
                    </p>
                  ),
                  // 自定义引用样式
                  blockquote: ({ node, children, ...props }: any) => (
                    <blockquote className='border-l-4 border-gray-300 pl-3 py-1 bg-gray-100 italic text-sm' {...props}>
                      {children}
                    </blockquote>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            </div>

            {/* 推理中的光标 */}
            {!isComplete && <span className='inline-block w-2 h-4 bg-gray-500 animate-pulse ml-1'>|</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
