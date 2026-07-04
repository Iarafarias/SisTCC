import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { ListTasksDto } from "./dto/list-tasks.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(createTaskDto: CreateTaskDto) {
    return this.prisma.task.create({ data: createTaskDto });
  }

  async findAll(user: Express.User, query: ListTasksDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      ...(query.advisorId ? { advisorId: query.advisorId } : {}),
      ...(query.studentId ? { studentId: query.studentId } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { description: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(query.dueFrom || query.dueTo
        ? {
            dueDate: {
              ...(query.dueFrom ? { gte: query.dueFrom } : {}),
              ...(query.dueTo ? { lte: query.dueTo } : {}),
            },
          }
        : {}),
    };

      const sortBy = query.sortBy ?? "dueDate";
      const sortOrder = query.sortOrder ?? "asc";
      const orderBy: Prisma.TaskOrderByWithRelationInput = { [sortBy]: sortOrder };

    if (user.role === Role.ADVISOR) {
      const advisor = await this.prisma.advisor.findFirst({ where: { userId: user.userId } });
      if (!advisor) {
        return {
          data: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }

      if (query.advisorId && query.advisorId !== advisor.id) {
        throw new ForbiddenException("Acesso negado a tarefas de outro orientador");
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
        throw new ForbiddenException("Acesso negado a tarefas de outro aluno");
      }

      where.studentId = student.id;
    }

    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take: limit,
        include: { advisor: true, student: true },
        orderBy,
      }),
      this.prisma.task.count({ where }),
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
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        advisor: { select: { id: true, userId: true } },
        student: { select: { id: true, userId: true } },
      },
    });

    if (!task) {
      throw new NotFoundException("Tarefa não encontrada");
    }

    if (user.role === Role.ADVISOR) {
      if (task.advisor.userId !== user.userId) {
        throw new ForbiddenException("Acesso negado a tarefas de outro orientador");
      }
    }

    if (user.role === Role.STUDENT) {
      if (task.student.userId !== user.userId) {
        throw new ForbiddenException("Acesso negado a tarefas de outro aluno");
      }
    }

    return task;
  }

  async update(user: Express.User, id: string, updateTaskDto: UpdateTaskDto) {
    await this.findOne(user, id);
    return this.prisma.task.update({ where: { id }, data: updateTaskDto });
  }

  async remove(user: Express.User, id: string) {
    await this.findOne(user, id);
    await this.prisma.task.delete({ where: { id } });
    return { message: "Tarefa removida com sucesso" };
  }
}
