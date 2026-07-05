import { apiClient } from "@/lib/api-client"
import type { User } from "@/types/user"

export interface AuthResponse {
  access_token: string
  user: User
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/api/auth/login", { email, password })
  return data
}

export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/api/auth/register", { name, email, password })
  return data
}
