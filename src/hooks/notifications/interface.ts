export type NotificationType = 'deed_recommendation' | 'unread_support_message' | 'daily_reminder' | 'new_feature';

export interface RecommendedItem {
  name: string;
  display_order?: number;
}

export interface DeedRecommendationData {
  key: string;
  category: 'hasanaat' | 'saiyyiaat';
  // Optional wording for the two rows on the card, e.g. { children: 'Daily prayers', scale: 'Track each prayer as' }.
  labels?: { children?: string; scale?: string };
  deed: {
    name: string;
    description?: string;
    children?: RecommendedItem[];
  };
  scale: {
    type: 'scale' | 'count';
    items?: RecommendedItem[];
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  created_at: string;
  description: string;
  type: NotificationType;
  read_at: string | null;
  data: Record<string, unknown> | null;
}
