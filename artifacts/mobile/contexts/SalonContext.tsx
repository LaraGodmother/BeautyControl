import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  professionalId: string;
  professionalName: string;
  serviceId: string;
  serviceName: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  price: number;
  duration: number;
  tenantId: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  duration: number;
  description: string;
  preparationNotes: string;
  internalNotes: string;
  tenantId: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalVisits: number;
  totalSpent: number;
  lastVisit: string;
  tenantId: string;
}

export interface Professional {
  id: string;
  name: string;
  email: string;
  specialties: string[];
  tenantId: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  conversationId: string;
}

export interface Note {
  id: string;
  professionalId: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
}

export interface SalonSettings {
  name: string;
  coverImage?: string;
  primaryColor: string;
  language: string;
}

const SEED_SERVICES: Service[] = [
  { id: "svc-1", name: "Corte Feminino", category: "Cabelo", price: 80, cost: 20, duration: 60, description: "Corte feminino personalizado", preparationNotes: "Lavar o cabelo antes", internalNotes: "", tenantId: "tenant-beauty-studio" },
  { id: "svc-2", name: "Coloração Completa", category: "Cabelo", price: 220, cost: 60, duration: 120, description: "Coloração completa com tintura premium", preparationNotes: "Teste alérgico 48h antes", internalNotes: "Usar luvas descartáveis", tenantId: "tenant-beauty-studio" },
  { id: "svc-3", name: "Manicure", category: "Unhas", price: 45, cost: 10, duration: 45, description: "Manicure completa com esmaltação", preparationNotes: "", internalNotes: "", tenantId: "tenant-beauty-studio" },
  { id: "svc-4", name: "Pedicure", category: "Unhas", price: 55, cost: 12, duration: 50, description: "Pedicure completa com hidratação", preparationNotes: "", internalNotes: "", tenantId: "tenant-beauty-studio" },
  { id: "svc-5", name: "Depilação", category: "Estética", price: 70, cost: 15, duration: 40, description: "Depilação cera quente", preparationNotes: "Pelo deve ter 5mm", internalNotes: "", tenantId: "tenant-beauty-studio" },
  { id: "svc-6", name: "Corte Masculino", category: "Barba", price: 50, cost: 10, duration: 30, description: "Corte masculino moderno", preparationNotes: "", internalNotes: "", tenantId: "tenant-beauty-studio" },
  { id: "svc-7", name: "Barba Completa", category: "Barba", price: 35, cost: 8, duration: 25, description: "Modelagem e hidratação de barba", preparationNotes: "", internalNotes: "", tenantId: "tenant-beauty-studio" },
];

const SEED_CLIENTS: Client[] = [
  { id: "client-1", name: "Maria Santos", email: "maria@email.com", phone: "(11) 98765-4321", totalVisits: 12, totalSpent: 840, lastVisit: "2026-06-05", tenantId: "tenant-beauty-studio" },
  { id: "client-2", name: "Joana Pereira", email: "joana@email.com", phone: "(11) 97654-3210", totalVisits: 8, totalSpent: 520, lastVisit: "2026-06-08", tenantId: "tenant-beauty-studio" },
  { id: "client-3", name: "Fernanda Lima", email: "fernanda@email.com", phone: "(11) 96543-2109", totalVisits: 5, totalSpent: 325, lastVisit: "2026-05-28", tenantId: "tenant-beauty-studio" },
  { id: "client-4", name: "Roberto Alves", email: "roberto@email.com", phone: "(11) 95432-1098", totalVisits: 15, totalSpent: 600, lastVisit: "2026-06-09", tenantId: "tenant-beauty-studio" },
];

const SEED_PROFESSIONALS: Professional[] = [
  { id: "pro-1", name: "Lucia Martins", email: "lucia@beauty.com", specialties: ["Cabelo", "Coloração"], tenantId: "tenant-beauty-studio" },
  { id: "pro-2", name: "Carlos Rocha", email: "carlos@beauty.com", specialties: ["Barba", "Corte Masculino"], tenantId: "tenant-beauty-studio" },
];

const today = new Date().toISOString().split("T")[0];
const SEED_APPOINTMENTS: Appointment[] = [
  { id: "apt-1", clientId: "client-1", clientName: "Maria Santos", professionalId: "pro-1", professionalName: "Lucia Martins", serviceId: "svc-1", serviceName: "Corte Feminino", date: today, time: "09:00", status: "confirmed", price: 80, duration: 60, tenantId: "tenant-beauty-studio" },
  { id: "apt-2", clientId: "client-2", clientName: "Joana Pereira", professionalId: "pro-1", professionalName: "Lucia Martins", serviceId: "svc-2", serviceName: "Coloração Completa", date: today, time: "11:00", status: "pending", price: 220, duration: 120, tenantId: "tenant-beauty-studio" },
  { id: "apt-3", clientId: "client-4", clientName: "Roberto Alves", professionalId: "pro-2", professionalName: "Carlos Rocha", serviceId: "svc-6", serviceName: "Corte Masculino", date: today, time: "14:00", status: "completed", price: 50, duration: 30, tenantId: "tenant-beauty-studio" },
  { id: "apt-4", clientId: "client-3", clientName: "Fernanda Lima", professionalId: "pro-1", professionalName: "Lucia Martins", serviceId: "svc-3", serviceName: "Manicure", date: today, time: "15:30", status: "pending", price: 45, duration: 45, tenantId: "tenant-beauty-studio" },
  { id: "apt-5", clientId: "client-1", clientName: "Maria Santos", professionalId: "pro-2", professionalName: "Carlos Rocha", serviceId: "svc-7", serviceName: "Barba Completa", date: "2026-06-12", time: "10:00", status: "confirmed", price: 35, duration: 25, tenantId: "tenant-beauty-studio" },
];

const SEED_MESSAGES: ChatMessage[] = [
  { id: "msg-1", senderId: "client-1", senderName: "Maria Santos", senderRole: "client", text: "Olá! Gostaria de agendar um corte.", timestamp: new Date(Date.now() - 3600000).toISOString(), conversationId: "conv-salon-client-1" },
  { id: "msg-2", senderId: "admin-1", senderName: "Beauty Studio", senderRole: "admin", text: "Oi Maria! Claro, temos horários disponíveis. O que prefere?", timestamp: new Date(Date.now() - 1800000).toISOString(), conversationId: "conv-salon-client-1" },
  { id: "msg-3", senderId: "client-1", senderName: "Maria Santos", senderRole: "client", text: "Que horas vocês abrem amanhã?", timestamp: new Date(Date.now() - 600000).toISOString(), conversationId: "conv-salon-client-1" },
];

interface SalonContextType {
  appointments: Appointment[];
  services: Service[];
  clients: Client[];
  professionals: Professional[];
  messages: ChatMessage[];
  notes: Note[];
  settings: SalonSettings;
  addAppointment: (apt: Omit<Appointment, "id">) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  addService: (svc: Omit<Service, "id">) => void;
  updateService: (id: string, svc: Partial<Service>) => void;
  deleteService: (id: string) => void;
  addClient: (client: Omit<Client, "id">) => void;
  sendMessage: (conversationId: string, senderId: string, senderName: string, senderRole: string, text: string) => void;
  addNote: (note: Omit<Note, "id" | "createdAt">) => void;
  deleteNote: (id: string) => void;
  updateSettings: (settings: Partial<SalonSettings>) => void;
}

const SalonContext = createContext<SalonContextType>({} as SalonContextType);

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>(SEED_APPOINTMENTS);
  const [services, setServices] = useState<Service[]>(SEED_SERVICES);
  const [clients, setClients] = useState<Client[]>(SEED_CLIENTS);
  const [professionals] = useState<Professional[]>(SEED_PROFESSIONALS);
  const [messages, setMessages] = useState<ChatMessage[]>(SEED_MESSAGES);
  const [notes, setNotes] = useState<Note[]>([]);
  const [settings, setSettings] = useState<SalonSettings>({
    name: "Beauty Studio Premium",
    primaryColor: "#C9456A",
    language: "pt",
  });

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem("salon_appointments"),
      AsyncStorage.getItem("salon_notes"),
      AsyncStorage.getItem("salon_settings"),
    ]).then(([apts, nts, stgs]) => {
      if (apts) setAppointments(JSON.parse(apts));
      if (nts) setNotes(JSON.parse(nts));
      if (stgs) setSettings(JSON.parse(stgs));
    });
  }, []);

  const addAppointment = useCallback((apt: Omit<Appointment, "id">) => {
    const newApt = { ...apt, id: `apt-${Date.now()}` };
    setAppointments((prev) => {
      const updated = [...prev, newApt];
      AsyncStorage.setItem("salon_appointments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateAppointmentStatus = useCallback((id: string, status: AppointmentStatus) => {
    setAppointments((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, status } : a));
      AsyncStorage.setItem("salon_appointments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addService = useCallback((svc: Omit<Service, "id">) => {
    const newSvc = { ...svc, id: `svc-${Date.now()}` };
    setServices((prev) => [...prev, newSvc]);
  }, []);

  const updateService = useCallback((id: string, svc: Partial<Service>) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...svc } : s)));
  }, []);

  const deleteService = useCallback((id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addClient = useCallback((client: Omit<Client, "id">) => {
    const newClient = { ...client, id: `client-${Date.now()}` };
    setClients((prev) => [...prev, newClient]);
  }, []);

  const sendMessage = useCallback(
    (conversationId: string, senderId: string, senderName: string, senderRole: string, text: string) => {
      const msg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId,
        senderName,
        senderRole,
        text,
        timestamp: new Date().toISOString(),
        conversationId,
      };
      setMessages((prev) => [...prev, msg]);
    },
    []
  );

  const addNote = useCallback((note: Omit<Note, "id" | "createdAt">) => {
    const newNote: Note = { ...note, id: `note-${Date.now()}`, createdAt: new Date().toISOString() };
    setNotes((prev) => {
      const updated = [...prev, newNote];
      AsyncStorage.setItem("salon_notes", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      AsyncStorage.setItem("salon_notes", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateSettings = useCallback((newSettings: Partial<SalonSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      AsyncStorage.setItem("salon_settings", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <SalonContext.Provider
      value={{
        appointments,
        services,
        clients,
        professionals,
        messages,
        notes,
        settings,
        addAppointment,
        updateAppointmentStatus,
        addService,
        updateService,
        deleteService,
        addClient,
        sendMessage,
        addNote,
        deleteNote,
        updateSettings,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export const useSalon = () => useContext(SalonContext);
