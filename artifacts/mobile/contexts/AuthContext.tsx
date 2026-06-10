import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "admin" | "professional" | "client";

export interface Salon {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  salonCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  tenantId: string;
  salonCode?: string;
  salonName?: string;
  avatar?: string;
  specialties?: string[];
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  salonName?: string;
  salonCode?: string;
  acceptedTerms: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
}

function generateSalonCode(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `BC-${digits}`;
}

const DEMO_SALON: Salon = {
  id: "tenant-beauty-studio",
  name: "Beauty Studio Premium",
  ownerName: "Ana Silva",
  email: "admin@beauty.com",
  phone: "(11) 99999-0000",
  salonCode: "BC-847291",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const DEMO_USERS: (User & { password: string })[] = [
  {
    id: "admin-1",
    name: "Ana Silva",
    email: "admin@beauty.com",
    password: "123456",
    phone: "(11) 99999-0000",
    role: "admin",
    tenantId: "tenant-beauty-studio",
    salonCode: "BC-847291",
    salonName: "Beauty Studio Premium",
  },
  {
    id: "pro-1",
    name: "Lucia Martins",
    email: "lucia@beauty.com",
    password: "123456",
    phone: "(11) 98888-0001",
    role: "professional",
    tenantId: "tenant-beauty-studio",
    specialties: ["Cabelo", "Coloração"],
  },
  {
    id: "pro-2",
    name: "Carlos Rocha",
    email: "carlos@beauty.com",
    password: "123456",
    phone: "(11) 97777-0002",
    role: "professional",
    tenantId: "tenant-beauty-studio",
    specialties: ["Barba", "Corte Masculino"],
  },
  {
    id: "client-1",
    name: "Maria Santos",
    email: "maria@email.com",
    password: "123456",
    phone: "(11) 96666-0003",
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
    seedDemoSalon();
  }, []);

  async function seedDemoSalon() {
    try {
      const existing = await AsyncStorage.getItem("salons_registry");
      if (!existing) {
        await AsyncStorage.setItem("salons_registry", JSON.stringify([DEMO_SALON]));
      }
    } catch (_) {}
  }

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
    const trimmedEmail = email.trim().toLowerCase();

    const demo = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );
    if (demo) {
      const { password: _p, ...userData } = demo;
      setUser(userData);
      await AsyncStorage.setItem("current_user", JSON.stringify(userData));
      return { success: true };
    }

    try {
      const usersRaw = await AsyncStorage.getItem("registered_users");
      const users: (User & { password: string })[] = usersRaw ? JSON.parse(usersRaw) : [];
      const found = users.find((u) => u.email.toLowerCase() === trimmedEmail && u.password === password);
      if (!found) return { success: false, error: "E-mail ou senha inválidos" };
      const { password: _p, ...userData } = found;
      setUser(userData);
      await AsyncStorage.setItem("current_user", JSON.stringify(userData));
      return { success: true };
    } catch (_) {
      return { success: false, error: "Erro ao fazer login. Tente novamente." };
    }
  }

  async function register(data: RegisterData) {
    if (!data.acceptedTerms) {
      return { success: false, error: "Você deve aceitar os Termos de Uso e Política de Privacidade." };
    }

    const trimmedEmail = data.email.trim().toLowerCase();

    const isDemoEmail = DEMO_USERS.some((u) => u.email.toLowerCase() === trimmedEmail);
    if (isDemoEmail) return { success: false, error: "Este e-mail já está em uso." };

    try {
      const usersRaw = await AsyncStorage.getItem("registered_users");
      const users: (User & { password: string })[] = usersRaw ? JSON.parse(usersRaw) : [];
      const emailExists = users.some((u) => u.email.toLowerCase() === trimmedEmail);
      if (emailExists) return { success: false, error: "Este e-mail já está em uso." };

      let tenantId = "";
      let salonName = "";

      if (data.role === "admin") {
        const salonCode = generateSalonCode();
        const salonsRaw = await AsyncStorage.getItem("salons_registry");
        const salons: Salon[] = salonsRaw ? JSON.parse(salonsRaw) : [];

        const newSalon: Salon = {
          id: `salon-${Date.now()}`,
          name: data.salonName || `Salão de ${data.name}`,
          ownerName: data.name,
          email: trimmedEmail,
          phone: data.phone,
          salonCode,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        salons.push(newSalon);
        await AsyncStorage.setItem("salons_registry", JSON.stringify(salons));
        tenantId = newSalon.id;
        salonName = newSalon.name;

        const newUser: User = {
          id: `user-${Date.now()}`,
          name: data.name.trim(),
          email: trimmedEmail,
          phone: data.phone,
          role: "admin",
          tenantId,
          salonCode,
          salonName,
        };
        users.push({ ...newUser, password: data.password });
        await AsyncStorage.setItem("registered_users", JSON.stringify(users));
        setUser(newUser);
        await AsyncStorage.setItem("current_user", JSON.stringify(newUser));
        return { success: true };
      }

      if (data.role === "professional" || data.role === "client") {
        if (!data.salonCode) {
          return { success: false, error: "Código do salão obrigatório." };
        }
        const code = data.salonCode.trim().toUpperCase();
        const salonsRaw = await AsyncStorage.getItem("salons_registry");
        const salons: Salon[] = salonsRaw ? JSON.parse(salonsRaw) : [];
        const salon = salons.find((s) => s.salonCode.toUpperCase() === code);
        if (!salon) {
          return { success: false, error: "Código de salão inválido. Solicite ao seu administrador." };
        }
        tenantId = salon.id;
        salonName = salon.name;

        const newUser: User = {
          id: `user-${Date.now()}`,
          name: data.name.trim(),
          email: trimmedEmail,
          phone: data.phone,
          role: data.role,
          tenantId,
          salonName,
        };
        users.push({ ...newUser, password: data.password });
        await AsyncStorage.setItem("registered_users", JSON.stringify(users));
        setUser(newUser);
        await AsyncStorage.setItem("current_user", JSON.stringify(newUser));
        return { success: true };
      }

      return { success: false, error: "Tipo de conta inválido." };
    } catch (_) {
      return { success: false, error: "Erro ao criar conta. Tente novamente." };
    }
  }

  async function requestPasswordReset(email: string) {
    const trimmedEmail = email.trim().toLowerCase();
    const isDemoEmail = DEMO_USERS.some((u) => u.email.toLowerCase() === trimmedEmail);
    const usersRaw = await AsyncStorage.getItem("registered_users");
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
    const exists = isDemoEmail || users.some((u) => u.email.toLowerCase() === trimmedEmail);
    if (!exists) {
      return { success: false, error: "Nenhuma conta encontrada com este e-mail." };
    }
    return { success: true };
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem("current_user");
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, requestPasswordReset }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
