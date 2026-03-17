import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  Complaint,
  CreateComplaintDto,
  ApiResponse,
  PaginationMeta,
} from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const complaintKeys = {
  all: ['complaints'] as const,
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    [...complaintKeys.all, 'list', params] as const,
  detail: (id: string) => [...complaintKeys.all, 'detail', id] as const,
};

// ─── useComplaints ───────────────────────────────────────────

export function useComplaints(params?: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  return useQuery<{
    complaints: Complaint[];
    meta: PaginationMeta;
  }>({
    queryKey: complaintKeys.list(params),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Complaint[]>>(
        '/complaints',
        { params },
      );
      return {
        complaints: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
      };
    },
  });
}

// ─── useComplaint ────────────────────────────────────────────

export function useComplaint(id: string) {
  return useQuery<Complaint>({
    queryKey: complaintKeys.detail(id),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Complaint>>(
        `/complaints/${id}`,
      );
      return res.data;
    },
    enabled: !!id,
  });
}

// ─── useCreateComplaint ──────────────────────────────────────

export function useCreateComplaint() {
  const queryClient = useQueryClient();

  return useMutation<Complaint, Error, CreateComplaintDto>({
    mutationFn: async (dto) => {
      const { data: res } = await api.post<ApiResponse<Complaint>>(
        '/complaints',
        dto,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.all });
    },
  });
}

// ─── useUpdateComplaintStatus (Admin) ────────────────────────

export function useUpdateComplaintStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    Complaint,
    Error,
    { id: string; status: string; adminNote?: string }
  >({
    mutationFn: async ({ id, status, adminNote }) => {
      const { data: res } = await api.patch<ApiResponse<Complaint>>(
        `/complaints/${id}/status`,
        { status, adminNote },
      );
      return res.data;
    },
    onSuccess: (complaint) => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.all });
      queryClient.setQueryData(
        complaintKeys.detail(complaint.id),
        complaint,
      );
    },
  });
}
