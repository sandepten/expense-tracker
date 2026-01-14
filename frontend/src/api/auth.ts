import api from "./client";
import type { User } from "../types";

interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  signup: async (email: string, password: string, name: string) => {
    const { data } = await api.post<AuthResponse>("/auth/signup", {
      email,
      password,
      name,
    });
    return data;
  },

  login: async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    return data;
  },

  me: async () => {
    const { data } = await api.get<{ user: User }>("/auth/me");
    return data.user;
  },
};
