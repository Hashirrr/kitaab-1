import { QUERY } from '@/constants/query';
import { LocalStorage } from '@/constants/enums';
import { DeedRecommendationData } from './interface';
import { addRecommendedDeed, dismissNotification, getNotifications, getUnreadCount, markAllNotificationsRead } from './api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const { notifications, deeds } = QUERY;
const UNREAD_COUNT_KEY = [notifications, 'unread-count'];
const UNREAD_COUNT_REFRESH_MS = 60 * 1000;

export const useGetNotifications = () => {
  const hasToken = typeof window !== 'undefined' ? localStorage.getItem(LocalStorage.access_token) : null;

  return useQuery({
    enabled: !!hasToken,
    queryKey: [notifications],
    queryFn: getNotifications
  });
};

// The number on the sidebar. It refreshes every minute, so a new notification shows up without a reload.
export const useGetUnreadCount = () => {
  const hasToken = typeof window !== 'undefined' ? localStorage.getItem(LocalStorage.access_token) : null;

  return useQuery({
    enabled: !!hasToken,
    queryFn: getUnreadCount,
    queryKey: UNREAD_COUNT_KEY,
    refetchInterval: UNREAD_COUNT_REFRESH_MS
  });
};

// The list is not refetched here, so the cards keep their "New" badge until the user leaves the page.
export const useMarkNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.setQueryData(UNREAD_COUNT_KEY, 0)
  });
};

export const useDismissNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dismissNotification(id),
    onSuccess: async () => await queryClient.invalidateQueries({ queryKey: [notifications] })
  });
};

export const useAddRecommendedDeed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: DeedRecommendationData }) => {
      await addRecommendedDeed(data);
      await dismissNotification(id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [notifications] });
      await queryClient.invalidateQueries({ queryKey: [deeds] });
    }
  });
};
