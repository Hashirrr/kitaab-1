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
// The tag the backend gives every support push.
const SUPPORT_PUSH_TAG = 'support-message';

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

// Swaps a message that is still sending for the saved one. It is found by its temporary id, or by its text when the live
// copy arrives before the request answers. The key stays, so the bubble does not appear a second time.
const settle = (previous: ChatMessage[], saved: ChatMessage, pending_id?: string): ChatMessage[] => {
  const isPending = (message: ChatMessage) => message.pending && (pending_id ? message.id === pending_id : message.text === saved.text);
  if (previous.some((message) => message.id === saved.id)) return pending_id ? previous.filter((message) => !isPending(message)) : previous;
  const sending = previous.find(isPending);
  return sending ? merge(previous.filter((message) => message !== sending), [{ ...saved, key: sending.key }]) : merge(previous, [saved]);
};

export function useSupportChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<SupportStatus>('connecting');
  const queryClient = useQueryClient();

  // The chat is open, so any support notification is stale: clear it, close its push on this device, and refresh the
  // sidebar number and the list.
  const clearNotification = useCallback(() => {
    navigator.serviceWorker?.getRegistration()
      .then((registration) => registration?.getNotifications({ tag: SUPPORT_PUSH_TAG }))
      .then((shown) => shown?.forEach((notification) => notification.close()))
      .catch(() => undefined);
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
          const incoming = toChatMessage({ id, text, ts, from_support: message.name === 'reply' });
          setMessages((previous) => message.name === 'reply' ? merge(previous, [incoming]) : settle(previous, incoming));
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

  // The message shows at once as sending, and is taken away again if it could not be saved.
  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const pending_id = `pending-${Date.now()}-${Math.random()}`;
    setMessages((previous) => [...previous, { id: pending_id, key: pending_id, text: trimmed, timestamp: Date.now(), sender: MessageSender.me, pending: true }]);
    try {
      const { data } = await api.post<ApiMessage>(ENDPOINTS.support_messages, { message: trimmed });
      setMessages((previous) => settle(previous, toChatMessage(data), pending_id));
    } catch (error) {
      setMessages((previous) => previous.filter((message) => message.id !== pending_id));
      throw error;
    }
  }, []);

  return { messages, status, send };
}
