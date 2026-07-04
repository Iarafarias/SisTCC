import { createContext, useContext, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { parseJwt } from "../../lib/jwt";
import type { AuthUser, LoginPayload, LoginResponse } from "../../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function hydrateUser(): AuthUser | null {
  const token = localStorage.getItem("tcc.accessToken");
  if (!token) {
    return null;
  }

  const payload = parseJwt(token);
  if (!payload) {
    localStorage.removeItem("tcc.accessToken");
    return null;
  }

  return {
    userId: payload.sub,
    email: payload.email,
    role: payload.role,
    accessToken: token,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => hydrateUser());

  async function login(payload: LoginPayload): Promise<void> {
    const response = await api.post<LoginResponse>("/auth/login", payload);
    const token = response.data.accessToken;
    const decoded = parseJwt(token);
    if (!decoded) {
      throw new Error("Token inválido");
    }

    const authUser: AuthUser = {
      userId: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      accessToken: token,
    };

    localStorage.setItem("tcc.accessToken", token);
    setUser(authUser);
  }

  function logout(): void {
    localStorage.removeItem("tcc.accessToken");
    setUser(null);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login,
      logout,
      isAuthenticated: Boolean(user),
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}
