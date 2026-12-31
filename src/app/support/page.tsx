'use client';

import clsx from 'clsx';
import { IoSend } from 'react-icons/io5';
import styles from './support.module.css';
import { useEffect, useRef, useState } from 'react';
import { MessageSender } from '@/constants/enums';
import { useSupportChat } from '@/hooks/support/useSupportChat';
import { SUPPORT_NOTE, SUPPORT_GREETING, formatMessageTime, handleKeyDown, handleTextareaInput, resetTextareaHeight } from './utils';

export default function Support() {
  const [inputText, setInputText] = useState<string>('');
  const { messages, status, send } = useSupportChat();

  const messagesRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const submit = () => {
    const text = inputText.trim();
    if (!text || status !== 'connected') return;
    setInputText('');
    resetTextareaHeight(textareaRef.current);
    send(text).catch(() => setInputText((current) => current ? `${text}\n${current}` : text));
  };

  // Opened from the Reply button of a support notification: the box is ready to type in.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('reply')) textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <span className={styles.header__title}>Support</span>
        <span className={styles.header__status}>
          {status === 'connected' ? 'Online' : status === 'error' ? 'Unavailable' : 'Connecting...'}
        </span>
      </header>

      <div ref={messagesRef} className={styles.messages}>
        <div className={clsx(styles.message, styles.other)}>
          <div className={styles.bubble}>
            {status === 'error' ? 'Support chat is unavailable right now. Please sign in again or try later.' : SUPPORT_GREETING}
          </div>
        </div>
        {messages.map((msg) => (
          <div
            key={msg.key ?? msg.id}
            className={clsx(styles.message, msg.sender === MessageSender.me ? styles.self : styles.other, msg.pending && styles.is__sending)}
          >
            <div className={styles.bubble}>{msg.text}</div>
            {msg.pending
              ? <span className={styles.sending} role='status' aria-label='Sending' />
              : <span className={styles.message__time}>{formatMessageTime(msg.timestamp)}</span>}
          </div>
        ))}
      </div>

      <p className={styles.note}>{SUPPORT_NOTE}</p>

      <div className={styles.composer}>
        <textarea
          rows={1}
          ref={textareaRef}
          value={inputText}
          className={styles.textarea}
          onInput={handleTextareaInput}
          placeholder="Type a message..."
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, submit)}
        />
        <button
          type="button"
          onClick={submit}
          className={styles.send}
          aria-label="Send message"
          disabled={!inputText.trim() || status !== 'connected'}
        >
          <IoSend size={16} />
        </button>
      </div>
    </div>
  );
}
