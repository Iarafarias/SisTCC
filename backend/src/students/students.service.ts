import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateStudentDto } from "./dto/create-student.dto";
import { ListStudentsDto } from "./dto/list-students.dto";
import { UpdateStudentDto } from "./dto/update-student.dto";

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createStudentDto: CreateStudentDto) {
    return this.prisma.student.create({ data: createStudentDto });
  }

  async findAll(user: Express.User, query: ListStudentsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.StudentWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.advisorId ? { advisorId: query.advisorId } : {}),
      ...(query.search
        ? {
            OR: [
              { registrationNumber: { contains: query.search, mode: "insensitive" } },
              { tccTitle: { contains: query.search, mode: "insensitive" } },
              { user: { name: { contains: query.search, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

      const sortBy = query.sortBy ?? "createdAt";
      const sortOrder = query.sortOrder ?? "desc";
      const orderBy: Prisma.StudentOrderByWithRelationInput = { [sortBy]: sortOrder };

    if (user.role === Role.STUDENT) {
      const student = await this.prisma.student.findFirst({ where: { userId: user.userId } });
      if (!student) {
        return {
          data: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }

      if (query.advisorId) {
        throw new ForbiddenException("Acesso negado a filtros de orientador para aluno");
      }

      where.id = student.id;
    }

    if (user.role === Role.ADVISOR) {
      const advisor = await this.prisma.advisor.findFirst({ where: { userId: user.userId } });
      if (!advisor) {
        return {
          data: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }

      if (query.advisorId && query.advisorId !== advisor.id) {
        throw new ForbiddenException("Acesso negado a alunos de outro orientador");
      }

      where.advisorId = advisor.id;
    }

    const [data, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        include: { user: true, advisor: { include: { user: true } } },
        orderBy,
      }),
      this.prisma.student.count({ where }),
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
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        user: true,
        advisor: { include: { user: true } },
      },
    });

    if (!student) {
      throw new NotFoundException("Aluno não encontrado");
    }

    if (user.role === Role.ADVISOR) {
      if (student.advisor.userId !== user.userId) {
        throw new ForbiddenException("Acesso negado a aluno de outro orientador");
      }
    }

    if (user.role === Role.STUDENT) {
      if (student.userId !== user.userId) {
        throw new ForbiddenException("Acesso negado a dados de outro aluno");
      }
    }

    return student;
  }

  async update(user: Express.User, id: string, updateStudentDto: UpdateStudentDto) {
    await this.findOne(user, id);
    return this.prisma.student.update({ where: { id }, data: updateStudentDto });
  }

  async remove(user: Express.User, id: string) {
    await this.findOne(user, id);
    await this.prisma.student.delete({ where: { id } });
    return { message: "Aluno removido com sucesso" };
  }
}
