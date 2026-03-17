import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  Review,
  CreateReviewDto,
  HostReplyDto,
  ApiResponse,
  PaginationMeta,
} from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const reviewKeys = {
  all: ['reviews'] as const,
  byProperty: (propertyId: string) =>
    [...reviewKeys.all, 'property', propertyId] as const,
};

// ─── usePropertyReviews ──────────────────────────────────────

export function usePropertyReviews(
  propertyId: string,
  params?: { page?: number; limit?: number },
) {
  return useQuery<{
    reviews: Review[];
    meta: PaginationMeta;
  }>({
    queryKey: [...reviewKeys.byProperty(propertyId), params],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Review[]>>(
        `/properties/${propertyId}/reviews`,
        { params },
      );
      return {
        reviews: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
      };
    },
    enabled: !!propertyId,
  });
}

// ─── useCreateReview ─────────────────────────────────────────

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation<Review, Error, { bookingId: string; dto: CreateReviewDto }>(
    {
      mutationFn: async ({ bookingId, dto }) => {
        const { data: res } = await api.post<ApiResponse<Review>>(
          `/bookings/${bookingId}/review`,
          dto,
        );
        return res.data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      },
    },
  );
}

// ─── useHostReply ────────────────────────────────────────────

export function useHostReply() {
  const queryClient = useQueryClient();

  return useMutation<Review, Error, { reviewId: string; dto: HostReplyDto }>({
    mutationFn: async ({ reviewId, dto }) => {
      const { data: res } = await api.patch<ApiResponse<Review>>(
        `/reviews/${reviewId}/reply`,
        dto,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}
