/**
 * 打字机效果Hook
 * 用于模拟流式输出的打字效果
 */

import { useState, useEffect, useRef } from 'react';

interface UseTypingEffectOptions {
  speed?: number; // 打字速度（字符/秒）
  delay?: number; // 开始延迟（毫秒）
}

export function useTypingEffect(text: string, options: UseTypingEffectOptions = {}) {
  const { speed = 50, delay = 0 } = options;
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef(0);

  useEffect(() => {
    // 重置状态
    setDisplayedText('');
    setIsTyping(false);
    currentIndexRef.current = 0;

    if (!text) return;

    // 清除之前的timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // 开始打字效果
    const startTyping = () => {
      setIsTyping(true);

      const typeNextChar = () => {
        const currentIndex = currentIndexRef.current;

        if (currentIndex < text.length) {
          setDisplayedText(text.slice(0, currentIndex + 1));
          currentIndexRef.current += 1;

          // 计算下一个字符的延迟
          const charDelay = 1000 / speed; // 转换为毫秒
          timeoutRef.current = setTimeout(typeNextChar, charDelay);
        } else {
          setIsTyping(false);
        }
      };

      typeNextChar();
    };

    // 应用开始延迟
    if (delay > 0) {
      timeoutRef.current = setTimeout(startTyping, delay);
    } else {
      startTyping();
    }

    // 清理函数
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [text, speed, delay]);

  // 立即显示全部文本的函数
  const showFullText = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setDisplayedText(text);
    setIsTyping(false);
    currentIndexRef.current = text.length;
  };

  return {
    displayedText,
    isTyping,
    showFullText,
  };
}
