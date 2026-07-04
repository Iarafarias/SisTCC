import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateMeetingDto } from "./dto/create-meeting.dto";
import { ListMeetingsDto } from "./dto/list-meetings.dto";
import { UpdateMeetingDto } from "./dto/update-meeting.dto";

@Injectable()
export class MeetingsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createMeetingDto: CreateMeetingDto) {
    return this.prisma.meeting.create({ data: createMeetingDto });
  }

  async findAll(user: Express.User, query: ListMeetingsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.MeetingWhereInput = {
      ...(query.advisorId ? { advisorId: query.advisorId } : {}),
      ...(query.studentId ? { studentId: query.studentId } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.from || query.to
        ? {
            startsAt: {
              ...(query.from ? { gte: query.from } : {}),
              ...(query.to ? { lte: query.to } : {}),
            },
          }
        : {}),
    };

      const sortBy = query.sortBy ?? "startsAt";
      const sortOrder = query.sortOrder ?? "desc";
      const orderBy: Prisma.MeetingOrderByWithRelationInput = { [sortBy]: sortOrder };

    if (user.role === Role.ADVISOR) {
      const advisor = await this.prisma.advisor.findFirst({ where: { userId: user.userId } });
      if (!advisor) {
        return {
          data: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }

      if (query.advisorId && query.advisorId !== advisor.id) {
        throw new ForbiddenException("Acesso negado a reuniões de outro orientador");
      }

      where.advisorId = advisor.id;
    }

    if (user.role === Role.STUDENT) {
      const student = await this.prisma.student.findFirst({ where: { userId: user.userId } });
      if (!student) {
        return {
          data: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }

      if (query.studentId && query.studentId !== student.id) {
        throw new ForbiddenException("Acesso negado a reuniões de outro aluno");
      }

      where.studentId = student.id;
    }

    const [data, total] = await Promise.all([
      this.prisma.meeting.findMany({
        where,
        skip,
        take: limit,
        include: {
          advisor: true,
          student: {
            include: {
              user: true,
            },
          },
        },
        orderBy,
      }),
      this.prisma.meeting.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(user: Express.User, id: string) {
    const meeting = await this.prisma.meeting.findUnique({
      where: { id },
      include: {
        advisor: { select: { id: true, userId: true } },
        student: { select: { id: true, userId: true } },
      },
    });

    if (!meeting) {
      throw new NotFoundException("Reunião não encontrada");
    }

    if (user.role === Role.ADVISOR) {
      if (meeting.advisor.userId !== user.userId) {
        throw new ForbiddenException("Acesso negado a reuniões de outro orientador");
      }
    }

    if (user.role === Role.STUDENT) {
      if (meeting.student.userId !== user.userId) {
        throw new ForbiddenException("Acesso negado a reuniões de outro aluno");
      }
    }

    return meeting;
  }

  async update(user: Express.User, id: string, updateMeetingDto: UpdateMeetingDto) {
    await this.findOne(user, id);
    return this.prisma.meeting.update({ where: { id }, data: updateMeetingDto });
  }

  async remove(user: Express.User, id: string) {
    await this.findOne(user, id);
    await this.prisma.meeting.delete({ where: { id } });
    return { message: "Reunião removida com sucesso" };
  }
}
