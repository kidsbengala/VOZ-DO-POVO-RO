import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ReportStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
}

export function formatDate(date: string) {
  return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

export const STATUS_LABELS: Record<ReportStatus, string> = {
  PENDENTE: "Pendente",
  EM_ANALISE: "Em Análise",
  APROVADO: "Aprovado",
  REJEITADO: "Rejeitado",
  RESOLVIDO: "Resolvido",
};

export const STATUS_COLORS: Record<ReportStatus, string> = {
  PENDENTE: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  EM_ANALISE: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  APROVADO: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  REJEITADO: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  RESOLVIDO: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
};

export function getMainImage(attachments: { url: string; isMain: boolean }[]) {
  return (
    attachments?.find((a) => a.isMain)?.url ||
    attachments?.[0]?.url ||
    "/placeholder.jpg"
  );
}
