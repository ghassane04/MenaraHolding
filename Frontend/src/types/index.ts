export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  token: string; // JWT
}

export interface Collaborator {
  id: string;
  name: string;
  primaryEmail: string;
  secondaryEmail?: string;
  phoneNumber?: string;
  modules: string[];
  isActive: boolean;
  createdAt: Date;
}

export interface Module {
  id: string;
  name: string;
  description: string;
  color: string;
  isActive: boolean;
}

export interface Notification {
  id: string;
  title: string;
  content: string;
  recipients: string[]; // collaborator IDs
  modules: string[]; // module IDs
  scheduledType: 'immediate' | 'daily' | 'weekly' | 'monthly';
  scheduledTime?: string; // HH:mm format
  scheduledDay?: number; // for weekly (0-6) or monthly (1-31)
  status: 'draft' | 'scheduled' | 'sent' | 'failed';
  createdAt: Date;
  sentAt?: Date;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  isLoading: boolean;
}