import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateAdvisorDto } from "./dto/create-advisor.dto";
import { ListAdvisorsDto } from "./dto/list-advisors.dto";
import { UpdateAdvisorDto } from "./dto/update-advisor.dto";

@Injectable()
export class AdvisorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createAdvisorDto: CreateAdvisorDto) {
    return this.prisma.advisor.create({ data: createAdvisorDto });
  }

  async findAll(user: Express.User, query: ListAdvisorsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.AdvisorWhereInput = {
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.search
        ? {
            OR: [
              { expertiseArea: { contains: query.search, mode: "insensitive" } },
              { user: { name: { contains: query.search, mode: "insensitive" } } },
              { user: { email: { contains: query.search, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    if (user.role === Role.ADVISOR) {
      where.userId = user.userId;
    }

    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";
    const orderBy: Prisma.AdvisorOrderByWithRelationInput = { [sortBy]: sortOrder };

    const [data, total] = await Promise.all([
      this.prisma.advisor.findMany({
        where,
        skip,
        take: limit,
        include: { user: true, students: true },
        orderBy,
      }),
      this.prisma.advisor.count({ where }),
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

  async findOne(id: string) {
    const advisor = await this.prisma.advisor.findUnique({
      where: { id },
      include: { user: true, students: true },
    });

    if (!advisor) {
      throw new NotFoundException("Orientador não encontrado");
    }

    return advisor;
  }

  async update(id: string, updateAdvisorDto: UpdateAdvisorDto) {
    await this.findOne(id);
    return this.prisma.advisor.update({ where: { id }, data: updateAdvisorDto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.advisor.delete({ where: { id } });
    return { message: "Orientador removido com sucesso" };
  }
}
