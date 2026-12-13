
export interface User {
  id: string;
  email: string;
  displayName: string | null;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: User;
}

export interface RegisterInput {
  email: string;
  displayName?: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
