import dayjs from 'dayjs';
import { Overflow } from '@/constants/enums';

export const getDayLabel = (timestamp: number): string => {
  const d = dayjs(timestamp);
  const now = dayjs();
  if (d.isSame(now, 'day')) return 'Today';
  if (d.isSame(now.subtract(1, 'day'), 'day')) return 'Yesterday';
  if (d.isSame(now, 'year')) return d.format('MMMM D');
  return d.format('MMMM D, YYYY');
};

export const formatMessageTime = (timestamp: number): string => dayjs(timestamp).format('h:mm A');

export const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>): void => {
  const textarea = e.currentTarget;
  textarea.style.height = '40px';

  const maxHeight = 86;
  const scrollHeight = textarea.scrollHeight;

  if (scrollHeight > 40) {
    textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = scrollHeight > maxHeight ? Overflow.auto : Overflow.hidden;
  } else {
    textarea.style.height = '40px';
    textarea.style.overflowY = Overflow.hidden;
  }
};

export const resetTextareaHeight = (textarea: HTMLTextAreaElement | null): void => {
  if (textarea) {
    textarea.style.height = '40px';
    textarea.style.overflowY = Overflow.hidden;
  }
};

export const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, onSend: () => void): void => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    onSend();
  }
};

export const SUPPORT_GREETING = 'Welcome to Kitaab! Send us a message and our support team will reply here.';
