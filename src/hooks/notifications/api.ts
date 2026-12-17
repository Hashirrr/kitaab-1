import axios from '../axios';
import { ENDPOINTS } from '@/constants/endpoints';
import { createScales, updateScaleType } from '../scales/api';
import { createDeed, deleteDeed, getDeeds } from '../deeds/api';
import { DeedRecommendationData, NotificationItem } from './interface';

const { notifications, notification_dismiss, notifications_read_all, notifications_unread_count } = ENDPOINTS;

export const getNotifications = async (): Promise<NotificationItem[]> => {
  const { data } = await axios.get<NotificationItem[]>(notifications);
  return data;
};

export const getUnreadCount = async (): Promise<number> => {
  const { data } = await axios.get<{ count: number }>(notifications_unread_count);
  return data.count;
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await axios.patch(notifications_read_all);
};

// Dismissing removes it from the list. The server keeps the row so it is not recommended again.
export const dismissNotification = async (id: string): Promise<void> => {
  await axios.patch(notification_dismiss(id));
};

// Names are encrypted in the browser, so the server cannot create the deed itself.
// The deed is created as the Add Deed form does it, then its type and scale are set on the new root deed.
export const addRecommendedDeed = async ({ category, deed, scale }: DeedRecommendationData): Promise<void> => {
  const existingIds = new Set((await getDeeds(category)).map((item) => item.deed_item_id));

  await createDeed(category, {
    name: deed.name,
    description: deed.description,
    parent_deed_item_id: null,
    children: deed.children?.map((child, index) => ({
      name: child.name,
      parent_deed_item_id: null,
      display_order: child.display_order ?? index + 1
    }))
  });

  const created = (await getDeeds(category)).find((item) => !existingIds.has(item.deed_item_id));
  if (!created) throw new Error('The new deed could not be found');

  try {
    await updateScaleType(created.deed_item_id, { type: scale.type });
    if (scale.type === 'scale') {
      await createScales(created.deed_item_id, (scale.items ?? []).map((item, index) => ({
        name: item.name,
        description: null,
        display_order: item.display_order ?? index + 1
      })));
    }
  } catch (error) {
    // Do not leave a half set up deed behind.
    await deleteDeed(created.deed_item_id, category).catch(() => undefined);
    throw error;
  }
};
