import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  Booking,
  BookingFilters,
  CreateBookingDto,
  ApiResponse,
  PaginationMeta,
} from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const bookingKeys = {
  all: ['bookings'] as const,
  lists: () => [...bookingKeys.all, 'list'] as const,
  list: (filters: BookingFilters) =>
    [...bookingKeys.lists(), filters] as const,
  details: () => [...bookingKeys.all, 'detail'] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
};

// ─── useBookings ─────────────────────────────────────────────

export function useBookings(filters: BookingFilters = {}) {
  return useQuery<{
    bookings: Booking[];
    meta: PaginationMeta;
  }>({
    queryKey: bookingKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.set(key, String(value));
        }
      });
      const { data: res } = await api.get<ApiResponse<Booking[]>>(
        `/bookings?${params.toString()}`,
      );
      return {
        bookings: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
      };
    },
  });
}

// ─── useBooking ──────────────────────────────────────────────

export function useBooking(id: string) {
  return useQuery<Booking>({
    queryKey: bookingKeys.detail(id),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Booking>>(
        `/bookings/${id}`,
      );
      return res.data;
    },
    enabled: !!id,
  });
}

// ─── useCreateBooking ────────────────────────────────────────

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation<Booking, Error, CreateBookingDto>({
    mutationFn: async (dto) => {
      const { data: res } = await api.post<ApiResponse<Booking>>(
        '/bookings',
        dto,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
    },
  });
}

// ─── Booking Status Mutations ────────────────────────────────

function useBookingStatusMutation(
  action: string,
) {
  const queryClient = useQueryClient();

  return useMutation<Booking, Error, { id: string; note?: string }>({
    mutationFn: async ({ id, note }) => {
      const { data: res } = await api.patch<ApiResponse<Booking>>(
        `/bookings/${id}/${action}`,
        note ? { note } : undefined,
      );
      return res.data;
    },
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      queryClient.setQueryData(bookingKeys.detail(booking.id), booking);
    },
  });
}

export function useConfirmBooking() {
  return useBookingStatusMutation('confirm');
}

export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation<Booking, Error, { id: string; reason: string }>({
    mutationFn: async ({ id, reason }) => {
      const { data: res } = await api.patch<ApiResponse<Booking>>(
        `/bookings/${id}/reject`,
        { reason },
      );
      return res.data;
    },
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      queryClient.setQueryData(bookingKeys.detail(booking.id), booking);
    },
  });
}

export function useCheckIn() {
  return useBookingStatusMutation('check-in');
}

export function useCheckOut() {
  return useBookingStatusMutation('check-out');
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation<
    Booking,
    Error,
    { id: string; cancelReason?: string }
  >({
    mutationFn: async ({ id, cancelReason }) => {
      const { data: res } = await api.patch<ApiResponse<Booking>>(
        `/bookings/${id}/cancel`,
        cancelReason ? { cancelReason } : undefined,
      );
      return res.data;
    },
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      queryClient.setQueryData(bookingKeys.detail(booking.id), booking);
    },
  });
}
