export type Role = "COORDINATION" | "ADVISOR" | "STUDENT";

export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
  accessToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}
