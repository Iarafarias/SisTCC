import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function useUsers(params?: Record<string, any>) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Record<string, unknown>>>("/users", { params });
      return data;
    },
  });
}

export function useStudents(params?: Record<string, any>) {
  return useQuery({
    queryKey: ["students", params],
    queryFn: async ({ queryKey }) => {
      const [, params] = queryKey as [string, Record<string, any>?];
      const { data } = await api.get<PaginatedResponse<Record<string, unknown>>>("/students", {
        params,
      });
      return data;
    },
  });
}

export function useMeetings(params?: Record<string, any>) {
  return useQuery({
    queryKey: ["meetings", params],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Record<string, unknown>>>("/meetings", { params });
      return data;
    },
  });
}

export function useTasks(params?: Record<string, any>) {
  return useQuery({
    queryKey: ["tasks", params],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Record<string, unknown>>>("/tasks", { params });
      return data;
    },
  });
}

export function useAdvisors(params?: Record<string, any>) {
  return useQuery({
    queryKey: ["advisors", params],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Record<string, unknown>>>("/advisors", { params });
      return data;
    },
  });
}
