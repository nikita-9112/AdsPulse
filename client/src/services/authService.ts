
import axios from "axios";

import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  RegisterResponse,
  User,
} from "../types/auth.types";

const API_BASE_URL = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export async function registerUser(
  data: RegisterInput
): Promise<RegisterResponse> {
  const response = await api.post<RegisterResponse>("/users", data);
  return response.data;
}

export async function loginUser(
  data: LoginInput
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>("/users/login", data);
  return response.data;
}


export async function loginDemoUser(): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>("/users/demo-login");
  return response.data;
}

export async function getMyProfile(): Promise<User> {
  const response = await api.get<{ data: User }>("/users/me");

  return response.data.data;
}


export async function logoutUser(): Promise<void> {
  await api.post("/users/logout");
}

