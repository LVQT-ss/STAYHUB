import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Notification, ApiResponse, PaginationMeta } from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (params?: { page?: number; limit?: number }) =>
    [...notificationKeys.all, 'list', params] as const,
  unreadCount: () => [...notificationKeys.all, 'unreadCount'] as const,
};

// ─── useNotifications ────────────────────────────────────────

export function useNotifications(params?: { page?: number; limit?: number }) {
  return useQuery<{
    notifications: Notification[];
    meta: PaginationMeta;
  }>({
    queryKey: notificationKeys.list(params),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Notification[]>>(
        '/notifications',
        { params },
      );
      return {
        notifications: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
      };
    },
  });
}

// ─── useUnreadNotificationCount ──────────────────────────────

export function useUnreadNotificationCount() {
  return useQuery<number>({
    queryKey: notificationKeys.unreadCount(),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<{ count: number }>>(
        '/notifications/unread-count',
      );
      return res.data.count;
    },
    refetchInterval: 30_000, // Poll every 30 seconds
  });
}

// ─── useMarkNotificationRead ─────────────────────────────────

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (notificationId) => {
      await api.patch(`/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

// ─── useMarkAllNotificationsRead ─────────────────────────────

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: async () => {
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

// ─── useDeleteNotification ───────────────────────────────────

export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (notificationId) => {
      await api.delete(`/notifications/${notificationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
