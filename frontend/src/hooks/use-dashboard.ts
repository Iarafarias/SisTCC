import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

interface DashboardStats {
  students: number;
  advisors: number;
  meetings: number;
  tasks: number;
  tasksByStatus?: Array<{ status: string; _count: number }>;
}

export interface CoordinationAdvisorSummary {
  id: string;
  name: string;
  email: string;
  studentsCount: number;
  meetingsCount: number;
  tasksCount: number;
  meetingsByStatus?: Record<string, number>;
  tasksByStatus?: Record<string, number>;
}

export interface CoordinationDashboardOverview {
  summary: {
    advisors: number;
    students: number;
    meetings: number;
    tasks: number;
    meetingsAll: number;
    tasksAll: number;
  };
  advisors: CoordinationAdvisorSummary[];
  studentsByAdvisor: Array<{
    id: string;
    name: string;
    count: number;
  }>;
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const { data } = await api.get<DashboardStats>("/dashboard/stats");
      return data;
    },
  });
}

export function useCoordinationDashboard(params?: Record<string, any>) {
  return useQuery({
    queryKey: ["dashboard-coordination", params],
    queryFn: async () => {
      const { data } = await api.get<CoordinationDashboardOverview>("/dashboard/coordination", { params });
      return data;
    },
  });
}
