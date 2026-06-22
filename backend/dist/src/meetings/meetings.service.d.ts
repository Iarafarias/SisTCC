import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateMeetingDto } from "./dto/create-meeting.dto";
import { ListMeetingsDto } from "./dto/list-meetings.dto";
import { UpdateMeetingDto } from "./dto/update-meeting.dto";
export declare class MeetingsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createMeetingDto: CreateMeetingDto): Prisma.Prisma__MeetingClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MeetingStatus;
        advisorId: string;
        startsAt: Date;
        endsAt: Date | null;
        location: string | null;
        meetingLink: string | null;
        minutes: string | null;
        studentId: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(user: Express.User, query: ListMeetingsDto): Promise<{
        data: ({
            student: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                registrationNumber: string;
                tccTitle: string | null;
                status: import(".prisma/client").$Enums.StudentStatus;
                userId: string;
                advisorId: string;
            };
            advisor: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                expertiseArea: string | null;
                maxAdvisees: number;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MeetingStatus;
            advisorId: string;
            startsAt: Date;
            endsAt: Date | null;
            location: string | null;
            meetingLink: string | null;
            minutes: string | null;
            studentId: string;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MeetingStatus;
        advisorId: string;
        startsAt: Date;
        endsAt: Date | null;
        location: string | null;
        meetingLink: string | null;
        minutes: string | null;
        studentId: string;
    }>;
    update(id: string, updateMeetingDto: UpdateMeetingDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MeetingStatus;
        advisorId: string;
        startsAt: Date;
        endsAt: Date | null;
        location: string | null;
        meetingLink: string | null;
        minutes: string | null;
        studentId: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
