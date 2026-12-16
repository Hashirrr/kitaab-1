import { QUERY } from '@/constants/query';
import { LocalStorage } from '@/constants/enums';
import { DeedRecommendationData } from './interface';
import { addRecommendedDeed, dismissNotification, getNotifications } from './api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const { notifications, deeds } = QUERY;

export const useGetNotifications = () => {
  const hasToken = typeof window !== 'undefined' ? localStorage.getItem(LocalStorage.access_token) : null;

  return useQuery({
    enabled: !!hasToken,
    queryKey: [notifications],
    queryFn: getNotifications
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
