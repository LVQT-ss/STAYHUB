import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  RoomType,
  RoomCalendarDay,
  CreateRoomTypeDto,
  UpdateRoomTypeDto,
  BlockDatesDto,
  UnblockDatesDto,
  ApiResponse,
} from '@/types';
import { propertyKeys } from './use-properties';

// ─── Query Keys ──────────────────────────────────────────────

export const roomTypeKeys = {
  all: ['roomTypes'] as const,
  byProperty: (propertyId: string) =>
    [...roomTypeKeys.all, 'property', propertyId] as const,
  calendar: (roomTypeId: string, month: number, year: number) =>
    [...roomTypeKeys.all, 'calendar', roomTypeId, month, year] as const,
};

// ─── useRoomTypes ────────────────────────────────────────────

export function useRoomTypes(propertyId: string) {
  return useQuery<RoomType[]>({
    queryKey: roomTypeKeys.byProperty(propertyId),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<RoomType[]>>(
        `/properties/${propertyId}/room-types`,
      );
      return res.data;
    },
    enabled: !!propertyId,
  });
}

// ─── useCreateRoomType ───────────────────────────────────────

export function useCreateRoomType() {
  const queryClient = useQueryClient();

  return useMutation<RoomType, Error, CreateRoomTypeDto>({
    mutationFn: async (dto) => {
      const { data: res } = await api.post<ApiResponse<RoomType>>(
        `/properties/${dto.propertyId}/room-types`,
        dto,
      );
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: roomTypeKeys.byProperty(variables.propertyId),
      });
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
    },
  });
}

// ─── useUpdateRoomType ───────────────────────────────────────

export function useUpdateRoomType() {
  const queryClient = useQueryClient();

  return useMutation<
    RoomType,
    Error,
    { roomTypeId: string; propertyId: string; dto: UpdateRoomTypeDto }
  >({
    mutationFn: async ({ roomTypeId, dto }) => {
      const { data: res } = await api.patch<ApiResponse<RoomType>>(
        `/room-types/${roomTypeId}`,
        dto,
      );
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: roomTypeKeys.byProperty(variables.propertyId),
      });
    },
  });
}

// ─── useDeleteRoomType ───────────────────────────────────────

export function useDeleteRoomType() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { roomTypeId: string; propertyId: string }>({
    mutationFn: async ({ roomTypeId }) => {
      await api.delete(`/room-types/${roomTypeId}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: roomTypeKeys.byProperty(variables.propertyId),
      });
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
    },
  });
}

// ─── useBlockDates ───────────────────────────────────────────

export function useBlockDates() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, BlockDatesDto>({
    mutationFn: async (dto) => {
      await api.post(`/room-types/${dto.roomTypeId}/block-dates`, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomTypeKeys.all });
    },
  });
}

// ─── useUnblockDates ─────────────────────────────────────────

export function useUnblockDates() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, UnblockDatesDto>({
    mutationFn: async (dto) => {
      await api.post(`/room-types/${dto.roomTypeId}/unblock-dates`, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomTypeKeys.all });
    },
  });
}

// ─── useRoomCalendar ─────────────────────────────────────────

export function useRoomCalendar(
  roomTypeId: string,
  month: number,
  year: number,
) {
  return useQuery<RoomCalendarDay[]>({
    queryKey: roomTypeKeys.calendar(roomTypeId, month, year),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<RoomCalendarDay[]>>(
        `/room-types/${roomTypeId}/calendar`,
        { params: { month, year } },
      );
      return res.data;
    },
    enabled: !!roomTypeId && !!month && !!year,
  });
}
