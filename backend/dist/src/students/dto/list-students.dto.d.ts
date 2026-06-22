import { StudentStatus } from "@prisma/client";
export declare class ListStudentsDto {
    page?: number;
    limit?: number;
    search?: string;
    status?: StudentStatus;
    advisorId?: string;
    sortBy?: "createdAt" | "registrationNumber" | "status";
    sortOrder?: "asc" | "desc";
}
