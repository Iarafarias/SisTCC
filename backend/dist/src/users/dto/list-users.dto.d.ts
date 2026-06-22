import { Role } from "@prisma/client";
export declare class ListUsersDto {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
    isActive?: string;
    sortBy?: "createdAt" | "name" | "email";
    sortOrder?: "asc" | "desc";
}
