import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  Property,
  PropertyFilters,
  PropertyStatus,
  CreatePropertyDto,
  UpdatePropertyDto,
  ApiResponse,
  PaginationMeta,
} from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const propertyKeys = {
  all: ['properties'] as const,
  lists: () => [...propertyKeys.all, 'list'] as const,
  list: (filters: PropertyFilters) =>
    [...propertyKeys.lists(), filters] as const,
  details: () => [...propertyKeys.all, 'detail'] as const,
  detail: (slug: string) => [...propertyKeys.details(), slug] as const,
  featured: () => [...propertyKeys.all, 'featured'] as const,
  host: () => [...propertyKeys.all, 'host'] as const,
};

// ─── useProperties ───────────────────────────────────────────

export function useProperties(filters: PropertyFilters = {}) {
  return useQuery<{
    properties: Property[];
    meta: PaginationMeta;
  }>({
    queryKey: propertyKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach((v) => params.append(key, String(v)));
          } else {
            params.set(key, String(value));
          }
        }
      });
      const { data: res } = await api.get<
        ApiResponse<Property[]>
      >(`/properties?${params.toString()}`);
      return {
        properties: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
      };
    },
  });
}

// ─── useProperty ─────────────────────────────────────────────

export function useProperty(slug: string) {
  return useQuery<Property>({
    queryKey: propertyKeys.detail(slug),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Property>>(
        `/properties/${slug}`,
      );
      return res.data;
    },
    enabled: !!slug,
  });
}

// ─── useFeaturedProperties ───────────────────────────────────

export function useFeaturedProperties() {
  return useQuery<Property[]>({
    queryKey: propertyKeys.featured(),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Property[]>>(
        '/properties/featured',
      );
      return res.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// ─── useHostProperties ───────────────────────────────────────

export function useHostProperties() {
  return useQuery<Property[]>({
    queryKey: propertyKeys.host(),
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Property[]>>(
        '/properties/host/mine',
      );
      return res.data;
    },
  });
}

// ─── useCreateProperty ───────────────────────────────────────

export function useCreateProperty() {
  const queryClient = useQueryClient();

  return useMutation<Property, Error, CreatePropertyDto>({
    mutationFn: async (dto) => {
      const { data: res } = await api.post<ApiResponse<Property>>(
        '/properties',
        dto,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
    },
  });
}

// ─── useUpdateProperty ───────────────────────────────────────

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation<
    Property,
    Error,
    { id: string; dto: UpdatePropertyDto }
  >({
    mutationFn: async ({ id, dto }) => {
      const { data: res } = await api.patch<ApiResponse<Property>>(
        `/properties/${id}`,
        dto,
      );
      return res.data;
    },
    onSuccess: (property) => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
      queryClient.setQueryData(propertyKeys.detail(property.slug), property);
    },
  });
}

// ─── useDeleteProperty ───────────────────────────────────────

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`/properties/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
    },
  });
}

// ─── useUpdatePropertyStatus ─────────────────────────────────

export function useUpdatePropertyStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    Property,
    Error,
    { id: string; status: PropertyStatus }
  >({
    mutationFn: async ({ id, status }) => {
      const { data: res } = await api.patch<ApiResponse<Property>>(
        `/properties/${id}/status`,
        { status },
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: propertyKeys.all });
    },
  });
}
