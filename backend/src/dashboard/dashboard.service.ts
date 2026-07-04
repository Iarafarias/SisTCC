import { MeetingStatus, TaskStatus } from "@prisma/client";
import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface CoordinationAdvisorSummary {
  id: string;
  name: string;
  email: string;
  studentsCount: number;
  meetingsCount: number;
  tasksCount: number;
  meetingsByStatus: Record<string, number>;
  tasksByStatus: Record<string, number>;
}

export interface CoordinationDashboardOverview {
  summary: {
    advisors: number;
    students: number;
    meetings: number; // scheduled meetings (keeps existing meaning)
    tasks: number; // pending tasks (keeps existing meaning)
    meetingsAll: number; // total meetings (all statuses) in the period
    tasksAll: number; // total tasks (all statuses) in the period
  };
  advisors: CoordinationAdvisorSummary[];
  studentsByAdvisor: Array<{
    id: string;
    name: string;
    count: number;
  }>;
}

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [students, advisors, meetings, tasks, tasksByStatus] = await Promise.all([
      this.prisma.student.count(),
      this.prisma.advisor.count(),
      this.prisma.meeting.count(),
      this.prisma.task.count(),
      this.prisma.task.groupBy({ by: ["status"], _count: true }),
    ]);

    return {
      students,
      advisors,
      meetings,
      tasks,
      tasksByStatus,
    };
  }

  async getCoordinationOverview(startDate?: string, endDate?: string): Promise<CoordinationDashboardOverview> {
    const meetingDateFilter: any = {};
    const taskDateFilter: any = {};

    if (startDate) {
      const s = new Date(startDate);
      meetingDateFilter.gte = s;
      taskDateFilter.gte = s;
    }

    if (endDate) {
      const e = new Date(endDate);
      meetingDateFilter.lte = e;
      taskDateFilter.lte = e;
    }

    const [students, advisors, meetings, tasks, meetingsAll, tasksAll, advisorRows, meetingsByAdvisorAndStatus, tasksByAdvisorAndStatus] =
      await Promise.all([
      this.prisma.student.count(),
      this.prisma.advisor.count(),
      this.prisma.meeting.count({ where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}), status: MeetingStatus.SCHEDULED } }),
      this.prisma.task.count({ where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}), status: TaskStatus.PENDING } }),
      this.prisma.meeting.count({ where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) } }),
      this.prisma.task.count({ where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) } }),
      this.prisma.advisor.findMany({
        include: {
          user: true,
          _count: {
            select: {
              students: true,
            },
          },
        },
      }),
      this.prisma.meeting.groupBy({
        by: ["advisorId", "status"],
        where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) },
        _count: { _all: true },
      }),
      this.prisma.task.groupBy({
        by: ["advisorId", "status"],
        where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) },
        _count: { _all: true },
      }),
    ]);

    // Build maps: advisorId -> (status -> count)
    const meetingsMap = new Map<string, Map<string, number>>();
    for (const entry of meetingsByAdvisorAndStatus) {
      const aid = entry.advisorId as string;
      const status = String(entry.status);
      if (!meetingsMap.has(aid)) meetingsMap.set(aid, new Map());
      const inner = meetingsMap.get(aid)!;
      inner.set(status, (entry._count as any)._all ?? 0);
    }

    const tasksMap = new Map<string, Map<string, number>>();
    for (const entry of tasksByAdvisorAndStatus) {
      const aid = entry.advisorId as string;
      const status = String(entry.status);
      if (!tasksMap.has(aid)) tasksMap.set(aid, new Map());
      const inner = tasksMap.get(aid)!;
      inner.set(status, (entry._count as any)._all ?? 0);
    }

    // Compute sums from groupBy results for validation
    const meetingsSum = meetingsByAdvisorAndStatus.reduce((acc, e) => acc + ((e._count as any)?._all ?? 0), 0);
    const tasksSum = tasksByAdvisorAndStatus.reduce((acc, e) => acc + ((e._count as any)?._all ?? 0), 0);

    // Validate against totals returned by direct counts
    if (typeof meetingsAll !== "undefined" && meetingsAll !== meetingsSum) {
      this.logger.warn(
        `Mismatch in meetings totals for period ${startDate ?? "-"} / ${endDate ?? "-"}: meetingsAll=${meetingsAll} vs sum(groupBy)=${meetingsSum}`,
      );
    }

    if (typeof tasksAll !== "undefined" && tasksAll !== tasksSum) {
      this.logger.warn(
        `Mismatch in tasks totals for period ${startDate ?? "-"} / ${endDate ?? "-"}: tasksAll=${tasksAll} vs sum(groupBy)=${tasksSum}`,
      );
    }

    const advisorsList = advisorRows
      .map((advisor): CoordinationAdvisorSummary => ({
        id: advisor.id,
        name: advisor.user.name,
        email: advisor.user.email,
        studentsCount: advisor._count.students,
        meetingsCount: meetingsMap.get(advisor.id)?.get(String(MeetingStatus.SCHEDULED)) ?? 0,
        tasksCount: tasksMap.get(advisor.id)?.get(String(TaskStatus.PENDING)) ?? 0,
        meetingsByStatus: Object.fromEntries(meetingsMap.get(advisor.id) ?? new Map()),
        tasksByStatus: Object.fromEntries(tasksMap.get(advisor.id) ?? new Map()),
      }))
      .sort((a, b) => {
        if (b.studentsCount !== a.studentsCount) {
          return b.studentsCount - a.studentsCount;
        }

        return a.name.localeCompare(b.name);
      });

    return {
      summary: {
        advisors,
        students,
        meetings,
        tasks,
        meetingsAll,
        tasksAll,
      },
      advisors: advisorsList,
      studentsByAdvisor: advisorsList.map((advisor) => ({
        id: advisor.id,
        name: advisor.name,
        count: advisor.studentsCount,
      })),
    };
  }

  /**
   * Debug helper that returns raw groupBy arrays and computed sums to help
   * investigate mismatches between counts and grouped aggregates.
   */
  async getCoordinationOverviewDebug(startDate?: string, endDate?: string) {
    const meetingDateFilter: any = {};
    const taskDateFilter: any = {};

    if (startDate) {
      const s = new Date(startDate);
      meetingDateFilter.gte = s;
      taskDateFilter.gte = s;
    }

    if (endDate) {
      const e = new Date(endDate);
      meetingDateFilter.lte = e;
      taskDateFilter.lte = e;
    }

    const [meetingsAll, tasksAll, meetingsByAdvisorAndStatus, tasksByAdvisorAndStatus] = await Promise.all([
      this.prisma.meeting.count({ where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) } }),
      this.prisma.task.count({ where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) } }),
      this.prisma.meeting.groupBy({
        by: ["advisorId", "status"],
        where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) },
        _count: { _all: true },
      }),
      this.prisma.task.groupBy({
        by: ["advisorId", "status"],
        where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) },
        _count: { _all: true },
      }),
    ]);

    const meetingsSum = meetingsByAdvisorAndStatus.reduce((acc, e) => acc + ((e._count as any)?._all ?? 0), 0);
    const tasksSum = tasksByAdvisorAndStatus.reduce((acc, e) => acc + ((e._count as any)?._all ?? 0), 0);

    return {
      summary: {
        meetingsAll,
        tasksAll,
      },
      meetingsByAdvisorAndStatus,
      tasksByAdvisorAndStatus,
      meetingsSum,
      tasksSum,
    };
  }
}
