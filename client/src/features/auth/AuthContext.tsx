
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type { User } from "../../types/auth.types";
import {
  loginUser as loginUserApi,
} from "../../services/authService";

import type { LoginInput } from "../../types/auth.types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (data: LoginInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  async function login(data: LoginInput) {
    const response = await loginUserApi(data);

    setUser(response.data.user);
    setToken(response.data.token);
  }

  function logout() {
    setUser(null);
    setToken(null);
  }

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
