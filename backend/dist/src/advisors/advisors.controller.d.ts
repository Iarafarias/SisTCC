import { AdvisorsService } from "./advisors.service";
import { CreateAdvisorDto } from "./dto/create-advisor.dto";
import { ListAdvisorsDto } from "./dto/list-advisors.dto";
import { UpdateAdvisorDto } from "./dto/update-advisor.dto";
export declare class AdvisorsController {
    private readonly advisorsService;
    constructor(advisorsService: AdvisorsService);
    create(createAdvisorDto: CreateAdvisorDto): import(".prisma/client").Prisma.Prisma__AdvisorClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        expertiseArea: string | null;
        maxAdvisees: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(req: {
        user: Express.User;
    }, query: ListAdvisorsDto): Promise<{
        data: ({
            user: {
                id: string;
                name: string;
                email: string;
                passwordHash: string;
                role: import(".prisma/client").$Enums.Role;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
            };
            students: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                registrationNumber: string;
                tccTitle: string | null;
                status: import(".prisma/client").$Enums.StudentStatus;
                userId: string;
                advisorId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            expertiseArea: string | null;
            maxAdvisees: number;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
            passwordHash: string;
            role: import(".prisma/client").$Enums.Role;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        students: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            registrationNumber: string;
            tccTitle: string | null;
            status: import(".prisma/client").$Enums.StudentStatus;
            userId: string;
            advisorId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        expertiseArea: string | null;
        maxAdvisees: number;
    }>;
    update(id: string, updateAdvisorDto: UpdateAdvisorDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        expertiseArea: string | null;
        maxAdvisees: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
