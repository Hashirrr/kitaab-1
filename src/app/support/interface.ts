import { MessageSender } from '@/constants/enums';

export interface ChatMessage {
  key?: string;
  pending?: boolean;
  id: string;
  text: string;
  timestamp: number;
  senderName?: string;
  sender: MessageSender;
}