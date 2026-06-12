"use client";

import { create } from "zustand";
import { Report } from "@/lib/types";
import api from "@/lib/api";

interface ReportsState {
  reports: Report[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  filters: {
    neighborhood?: string;
    categoryId?: string;
    search?: string;
    orderBy?: "recent" | "supported" | "commented";
  };
  setFilters: (filters: Partial<ReportsState["filters"]>) => void;
  fetchReports: (page?: number) => Promise<void>;
  appendReports: () => Promise<void>;
  toggleSupport: (reportId: string) => Promise<{ supported: boolean; count: number }>;
}

export const useReportsStore = create<ReportsState>((set, get) => ({
  reports: [],
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  filters: { orderBy: "recent" },

  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters }, page: 1 })),

  fetchReports: async (page = 1) => {
    set({ isLoading: true });
    try {
      const { filters } = get();
      const params = { page, limit: 12, ...filters };
      const { data } = await api.get("/reports", { params });
      set({
        reports: data.reports,
        total: data.total,
        page: data.page,
        totalPages: data.totalPages,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  appendReports: async () => {
    const { page, totalPages, reports, filters, isLoading } = get();
    if (isLoading || page >= totalPages) return;
    set({ isLoading: true });
    try {
      const { data } = await api.get("/reports", { params: { page: page + 1, limit: 12, ...filters } });
      set({ reports: [...reports, ...data.reports], page: data.page, totalPages: data.totalPages });
    } finally {
      set({ isLoading: false });
    }
  },

  toggleSupport: async (reportId) => {
    const { data } = await api.post(`/supports/report/${reportId}`);
    return data;
  },
}));
