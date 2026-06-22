export declare class ListAdvisorsDto {
    page?: number;
    limit?: number;
    search?: string;
    userId?: string;
    sortBy?: "createdAt" | "maxAdvisees" | "expertiseArea";
    sortOrder?: "asc" | "desc";
}
