import * as Ably from 'ably';
import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/hooks/axios';
import { getMe } from '@/hooks/auth/api';
import { ENDPOINTS } from '@/constants/endpoints';
import { decryptValue } from '@/utils/encryption';
import { MessageSender } from '@/constants/enums';
import { ChatMessage } from '@/app/support/interface';

// Chat protocol (shared with the backoffice Support tab, no database involved):
//   support:inbox          users (publish only) send "message" here so support can discover conversations.
//   support:chat:{userId}  one channel per user. The user publishes "message" (own history),
//                          support publishes "reply". Ably history (rewind) restores the thread.
// Enable "Persist all messages" for the `support` namespace in the Ably dashboard,
// otherwise Ably keeps history for only about two minutes.
export type SupportStatus = 'connecting' | 'connected' | 'error';

const INBOX_CHANNEL = 'support:inbox';
const HISTORY_LIMIT = '100';

interface ChatPayload {
  id: string;
  text: string;
  ts: number;
}

export function useSupportChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<SupportStatus>('connecting');
  const sendRef = useRef<((text: string) => Promise<void>) | null>(null);

  useEffect(() => {
    let realtime: Ably.Realtime | null = null;
    let cancelled = false;

    const connect = async () => {
      try {
        const me = await getMe();
        const name = await decryptValue(me.full_name);
        if (cancelled) return;

        realtime = new Ably.Realtime({
          // Short-lived token from the backend; it only allows this user's own chat channel.
          authCallback: (_params, callback) => {
            api.get<{ token_request: Ably.TokenRequest }>(ENDPOINTS.support_token)
              .then((response) => callback(null, response.data.token_request))
              .catch((error) => {
                if (!cancelled) setStatus('error');
                callback(error, null);
              });
          }
        });
        realtime.connection.on('failed', () => { if (!cancelled) setStatus('error'); });
        const chat = realtime.channels.get(`support:chat:${me.id}`, { params: { rewind: HISTORY_LIMIT } });
        const inbox = realtime.channels.get(INBOX_CHANNEL);

        await chat.subscribe((message) => {
          if (message.name !== 'message' && message.name !== 'reply') return;
          const data = message.data as ChatPayload;
          const mine = message.name === 'message';
          setMessages((previous) => previous.some((item) => item.id === data.id) ? previous : [...previous, {
            id: data.id,
            text: data.text,
            timestamp: data.ts,
            senderName: mine ? undefined : 'Support',
            sender: mine ? MessageSender.me : MessageSender.other
          }].sort((a, b) => a.timestamp - b.timestamp));
        });

        sendRef.current = async (text: string) => {
          const payload: ChatPayload = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, ts: Date.now() };
          await Promise.all([
            chat.publish('message', payload),
            inbox.publish('message', { ...payload, userId: me.id, name, email: me.email })
          ]);
        };
        if (!cancelled) setStatus('connected');
      } catch {
        if (!cancelled) setStatus('error');
      }
    };

    connect();
    return () => {
      cancelled = true;
      sendRef.current = null;
      if (realtime && realtime.connection.state !== 'closed') realtime.close();
    };
  }, []);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (trimmed && sendRef.current) await sendRef.current(trimmed);
  }, []);

  return { messages, status, send };
}
