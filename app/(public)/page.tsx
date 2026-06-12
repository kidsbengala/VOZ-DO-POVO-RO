"use client";

import { useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ReportCard } from "@/components/reports/report-card";
import { ReportSkeletonGrid } from "@/components/reports/report-skeleton";
import { SearchFilters } from "@/components/reports/search-filters";
import { useReportsStore } from "@/store/reports.store";
import { useAuthStore } from "@/store/auth.store";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function HomePage() {
  const { reports, isLoading, totalPages, page, fetchReports, appendReports, toggleSupport } =
    useReportsStore();
  const { user } = useAuthStore();
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchReports(1);
  }, []);

  // Infinite scroll
  const onIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && !isLoading && page < totalPages) {
        appendReports();
      }
    },
    [isLoading, page, totalPages]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(onIntersect, { threshold: 0.1 });
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [onIntersect]);

  async function handleSupport(reportId: string) {
    if (!user) {
      toast.error("Faça login para apoiar uma denúncia");
      return;
    }
    try {
      await toggleSupport(reportId);
      await fetchReports(1);
    } catch {
      toast.error("Erro ao apoiar denúncia");
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl font-bold mb-2">
          📢 Voz do <span className="text-primary">POVO</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Denuncie problemas urbanos de Porto Velho e acompanhe as soluções em tempo real.
        </p>
      </motion.div>

      <SearchFilters />

      {isLoading && reports.length === 0 ? (
        <ReportSkeletonGrid />
      ) : reports.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-lg">Nenhuma denúncia encontrada</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((report, i) => (
              <ReportCard
                key={report.id}
                report={report}
                onSupport={handleSupport}
                index={i}
              />
            ))}
          </div>

          {/* Infinite scroll trigger */}
          <div ref={loaderRef} className="flex justify-center mt-8 h-12">
            {isLoading && page > 1 && (
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            )}
            {page >= totalPages && reports.length > 0 && (
              <p className="text-muted-foreground text-sm">Fim das denúncias</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
