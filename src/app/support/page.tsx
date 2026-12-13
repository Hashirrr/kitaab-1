'use client';

import clsx from 'clsx';
import { IoSend } from 'react-icons/io5';
import styles from './support.module.css';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useSupportChat } from '@/hooks/support/useSupportChat';
import { Cursor, IconButtonBackground, MessageSender } from '@/constants/enums';
import IconButton from '@/components/primitive/iconbutton/IconButton';
import { SUPPORT_GREETING, formatMessageTime, getDayLabel, handleKeyDown, handleTextareaInput, resetTextareaHeight } from './utils';

export default function Support() {
  const [inputText, setInputText] = useState<string>('');
  const { messages, status, send } = useSupportChat();

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const submit = () => {
    const text = inputText.trim();
    if (!text || status !== 'connected') return;
    setInputText('');
    resetTextareaHeight(textareaRef.current);
    send(text).catch(() => setInputText(text));
  };

  useEffect(() => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  return (
    <div className={styles.container}>
      <div className={styles.messages__area}>
        <div className={clsx(styles.message__row, styles.other)}>
          <span className={styles.message__sender}>Support</span>
          <div className={styles.message__bubble}>
            {status === 'error' ? 'Support chat is unavailable right now. Please sign in again or try later.' : SUPPORT_GREETING}
          </div>
        </div>
        {messages.map((msg, index) => {
          const isMine = msg.sender === MessageSender.me;
          const currentDay = getDayLabel(msg.timestamp);
          const prevDay = index > 0 ? getDayLabel(messages[index - 1].timestamp) : null;
          const showDateDivider = currentDay !== prevDay;

          return (
            <Fragment key={msg.id}>
              {showDateDivider && (
                <div className={styles.date__divider}>
                  <span className={styles.date__badge}>{currentDay}</span>
                </div>
              )}
              <div
                className={clsx(styles.message__row, {
                  [styles.self]: isMine,
                  [styles.other]: !isMine,
                })}
              >
                {!isMine && (
                  <span className={styles.message__sender}>{msg.senderName || 'Support'}</span>
                )}
                <div className={styles.message__bubble}>{msg.text}</div>
                <span className={styles.message__time}>
                  {formatMessageTime(msg.timestamp)}
                </span>
              </div>
            </Fragment>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      <div className={styles.input__card__container}>
        <div className={styles.input__card}>
          <div className={styles.textarea__wrapper}>
            <textarea
              rows={1}
              ref={textareaRef}
              value={inputText}
              className={styles.textarea}
              onInput={handleTextareaInput}
              placeholder="Type a message..."
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, () => submit())}
            />
          </div>
          <IconButton
            cursor={Cursor.pointer}
            aria-label="Send message"
            icon={<IoSend size={16} />}
            disabled={!inputText.trim() || status !== 'connected'}
            variant={IconButtonBackground.primary}
            onClick={() => submit()}
          />
        </div>
      </div>
    </div>
  );
}