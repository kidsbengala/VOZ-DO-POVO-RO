"use client";

import { useState, useEffect } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Category } from "@/lib/types";
import api from "@/lib/api";
import { useReportsStore } from "@/store/reports.store";
import { useDebounce } from "@/hooks/use-debounce";

export function SearchFilters() {
  const { filters, setFilters, fetchReports } = useReportsStore();
  const [search, setSearch] = useState(filters.search || "");
  const [categories, setCategories] = useState<Category[]>([]);
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data));
  }, []);

  useEffect(() => {
    setFilters({ search: debouncedSearch || undefined });
    fetchReports(1);
  }, [debouncedSearch]);

  function handleCategoryChange(value: string | null) {
    setFilters({ categoryId: !value || value === "all" ? undefined : value });
    fetchReports(1);
  }

  function handleOrderChange(value: string | null) {
    if (value) setFilters({ orderBy: value as any });
    fetchReports(1);
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar denúncias..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Select onValueChange={handleCategoryChange} defaultValue="all">
        <SelectTrigger className="w-full sm:w-52">
          <SelectValue placeholder="Categoria" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as categorias</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.icon} {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select onValueChange={handleOrderChange} defaultValue="recent">
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="Ordenar por" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="recent">Mais recentes</SelectItem>
          <SelectItem value="supported">Mais apoiadas</SelectItem>
          <SelectItem value="commented">Mais comentadas</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
