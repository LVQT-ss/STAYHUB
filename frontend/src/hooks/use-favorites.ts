import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Favorite, Property, ApiResponse } from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const favoriteKeys = {
  all: ['favorites'] as const,
  list: () => [...favoriteKeys.all, 'list'] as const,
  check: (propertyId: string) =>
    [...favoriteKeys.all, 'check', propertyId] as const,
};

// ─── useFavorites ────────────────────────────────────────────

export function useFavorites() {
  return useQuery<Favorite[]>({
    queryKey: favoriteKeys.list(),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Favorite[]>>(
        '/favorites',
      );
      return res.data;
    },
  });
}

// ─── useFavoriteProperties ───────────────────────────────────
// Returns favorite entries with populated property data

export function useFavoriteProperties() {
  return useQuery<Property[]>({
    queryKey: [...favoriteKeys.list(), 'properties'],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Property[]>>(
        '/favorites/properties',
      );
      return res.data;
    },
  });
}

// ─── useIsFavorite ───────────────────────────────────────────

export function useIsFavorite(propertyId: string) {
  return useQuery<boolean>({
    queryKey: favoriteKeys.check(propertyId),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<{ isFavorite: boolean }>>(
        `/favorites/check/${propertyId}`,
      );
      return res.data.isFavorite;
    },
    enabled: !!propertyId,
  });
}

// ─── useToggleFavorite ───────────────────────────────────────

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation<
    { isFavorite: boolean },
    Error,
    string
  >({
    mutationFn: async (propertyId) => {
      const { data: res } = await api.post<
        ApiResponse<{ isFavorite: boolean }>
      >(`/favorites/toggle/${propertyId}`);
      return res.data;
    },
    onSuccess: (_, propertyId) => {
      queryClient.invalidateQueries({ queryKey: favoriteKeys.all });
      queryClient.invalidateQueries({
        queryKey: favoriteKeys.check(propertyId),
      });
    },
  });
}
