import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "admin" | "professional" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId: string;
  inviteCode?: string;
  avatar?: string;
  phone?: string;
  specialties?: string[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  inviteCode?: string;
}

const DEMO_USERS: (User & { password: string })[] = [
  {
    id: "admin-1",
    name: "Ana Silva",
    email: "admin@beauty.com",
    password: "123456",
    role: "admin",
    tenantId: "tenant-beauty-studio",
    inviteCode: "BEAUTY2024",
  },
  {
    id: "pro-1",
    name: "Lucia Martins",
    email: "lucia@beauty.com",
    password: "123456",
    role: "professional",
    tenantId: "tenant-beauty-studio",
    specialties: ["Cabelo", "Coloração"],
  },
  {
    id: "pro-2",
    name: "Carlos Rocha",
    email: "carlos@beauty.com",
    password: "123456",
    role: "professional",
    tenantId: "tenant-beauty-studio",
    specialties: ["Barba", "Corte Masculino"],
  },
  {
    id: "client-1",
    name: "Maria Santos",
    email: "maria@email.com",
    password: "123456",
    role: "client",
    tenantId: "tenant-beauty-studio",
  },
];

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem("current_user");
      if (stored) setUser(JSON.parse(stored));
    } catch (_) {
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    const found = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return { success: false, error: "E-mail ou senha inválidos" };
    const { password: _p, ...userData } = found;
    setUser(userData);
    await AsyncStorage.setItem("current_user", JSON.stringify(userData));
    return { success: true };
  }

  async function register(data: RegisterData) {
    if (data.role === "professional") {
      if (!data.inviteCode || data.inviteCode.toUpperCase() !== "BEAUTY2024") {
        return { success: false, error: "Código de convite inválido" };
      }
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: data.name,
      email: data.email,
      role: data.role,
      tenantId: "tenant-beauty-studio",
    };
    setUser(newUser);
    await AsyncStorage.setItem("current_user", JSON.stringify(newUser));
    return { success: true };
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem("current_user");
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
