import { QUERY } from '@/constants/query';
import { useAppSelector } from '@/store/hooks';
import { selectDeedCategory } from '@/store/slices/selectors';
import { DeedCategoryApi, LocalStorage } from '@/constants/enums';
import { DeedRecommendationData } from './interface';
import { getDeeds } from '../deeds/api';
import { addRecommendedDeed, dismissNotification, getNotifications, getUnreadCount, markAllNotificationsRead } from './api';
import { normalizeDeedName } from '@/utils/deedname';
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

// Tells which recommended deeds the user already has, for the category they are in. Only that category is loaded, so a recommendation
// from the other one is not marked here; adding it still checks again at that moment. It shares its cache with the Deeds page.
export const useOwnedDeeds = (categories: string[]) => {
  const hasToken = typeof window !== 'undefined' ? localStorage.getItem(LocalStorage.access_token) : null;
  const activeCategory = DeedCategoryApi[useAppSelector(selectDeedCategory)];
  const { data, isSuccess, isError } = useQuery({
    enabled: !!hasToken && categories.includes(activeCategory),
    queryKey: [deeds, activeCategory],
    queryFn: () => getDeeds(activeCategory)
  });

  const isReady = (category: string): boolean => category !== activeCategory || isSuccess || isError;
  const hasDeed = (category: string, name: string): boolean =>
    category === activeCategory && !!data?.some((item) => normalizeDeedName(item.name) === normalizeDeedName(name));

  return { isReady, hasDeed };
};

export const useAddRecommendedDeed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // Resolves to false when the deed already existed. It is dismissed either way, because there is nothing left to add.
    mutationFn: async ({ id, data }: { id: string; data: DeedRecommendationData }): Promise<boolean> => {
      const wasAdded = await addRecommendedDeed(data);
      await dismissNotification(id);
      return wasAdded;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [notifications] });
      await queryClient.invalidateQueries({ queryKey: [deeds] });
    }
  });
};
