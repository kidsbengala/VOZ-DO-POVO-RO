export type UserRole = "USER" | "ADMIN";

export type ReportStatus =
  | "PENDENTE"
  | "EM_ANALISE"
  | "APROVADO"
  | "REJEITADO"
  | "RESOLVIDO";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isBlocked?: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  color?: string;
  isActive: boolean;
}

export interface Attachment {
  id: string;
  url: string;
  publicId: string;
  isMain: boolean;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; avatar?: string };
}

export interface StatusHistory {
  id: string;
  oldStatus?: ReportStatus;
  newStatus: ReportStatus;
  comment?: string;
  changedBy?: string;
  createdAt: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  neighborhood: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  isAnonymous: boolean;
  status: ReportStatus;
  userId: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
  category: Category;
  attachments: Attachment[];
  comments?: Comment[];
  statusHistory?: StatusHistory[];
  user?: { id: string; name: string; avatar?: string };
  userSupported?: boolean;
  _count?: { comments: number; supports: number };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  total: number;
  resolved: number;
  pending: number;
  rejected: number;
  inAnalysis: number;
  approved: number;
}

export interface NeighborhoodStat {
  neighborhood: string;
  count: number;
  percentage: string;
}

export interface CategoryStat {
  category: string;
  categoryId: string;
  color?: string;
  count: number;
}

export interface MonthlyStat {
  month: string;
  count: number;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  reportId?: string;
  createdAt: string;
}
