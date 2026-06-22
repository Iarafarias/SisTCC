import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DashboardService {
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
}
