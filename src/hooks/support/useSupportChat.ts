import * as Ably from 'ably';
import { useCallback, useEffect, useState } from 'react';
import api from '@/hooks/axios';
import { getMe } from '@/hooks/auth/api';
import { ENDPOINTS } from '@/constants/endpoints';
import { MessageSender } from '@/constants/enums';
import { ChatMessage } from '@/app/support/interface';
import { QUERY } from '@/constants/query';
import { useQueryClient } from '@tanstack/react-query';

// Messages are saved by the backend (POST /support/messages) and delivered live over Ably.
// The browser only listens: its token cannot publish.
//   support:chat:{userId}  "message" (this user) and "reply" (support), data { id, text, ts }
export type SupportStatus = 'connecting' | 'connected' | 'error';

interface ApiMessage {
  id: string;
  text: string;
  ts: number;
  from_support: boolean;
}

const toChatMessage = ({ id, text, ts, from_support }: ApiMessage): ChatMessage => ({
  id,
  text,
  timestamp: ts,
  senderName: from_support ? 'Support' : undefined,
  sender: from_support ? MessageSender.other : MessageSender.me
});

const merge = (previous: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] => {
  const known = new Set(previous.map((message) => message.id));
  const fresh = incoming.filter((message) => !known.has(message.id));
  return fresh.length ? [...previous, ...fresh].sort((a, b) => a.timestamp - b.timestamp) : previous;
};

export function useSupportChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<SupportStatus>('connecting');
  const queryClient = useQueryClient();

  // The chat is open, so any support notification is stale: clear it and refresh the sidebar number and the list.
  const clearNotification = useCallback(() => {
    api.patch(ENDPOINTS.support_messages_read)
      .then(() => queryClient.invalidateQueries({ queryKey: [QUERY.notifications] }))
      .catch(() => undefined);
  }, [queryClient]);

  useEffect(() => {
    let realtime: Ably.Realtime | null = null;
    let cancelled = false;

    const connect = async () => {
      try {
        const [me, history] = await Promise.all([
          getMe(),
          api.get<ApiMessage[]>(ENDPOINTS.support_messages).then((response) => response.data)
        ]);
        if (cancelled) return;
        setMessages((previous) => merge(previous, history.map(toChatMessage)));
        clearNotification();

        realtime = new Ably.Realtime({
          // Short-lived token from the backend; it only lets this user listen to their own chat channel.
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
        await realtime.channels.get(`support:chat:${me.id}`).subscribe((message) => {
          if (message.name !== 'message' && message.name !== 'reply') return;
          const { id, text, ts } = message.data as { id: string; text: string; ts: number };
          setMessages((previous) => merge(previous, [toChatMessage({ id, text, ts, from_support: message.name === 'reply' })]));
          // The reply is on screen, but the backend notifies before the live message lands, so clear it again.
          if (message.name === 'reply') clearNotification();
        });
        if (!cancelled) setStatus('connected');
      } catch {
        if (!cancelled) setStatus('error');
      }
    };

    connect();
    return () => {
      cancelled = true;
      if (realtime && realtime.connection.state !== 'closed') realtime.close();
    };
  }, [clearNotification]);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const { data } = await api.post<ApiMessage>(ENDPOINTS.support_messages, { message: trimmed });
    setMessages((previous) => merge(previous, [toChatMessage(data)]));
  }, []);

  return { messages, status, send };
}
