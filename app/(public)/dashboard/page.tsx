"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, LineChart, Line,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardStats, NeighborhoodStat, CategoryStat, MonthlyStat } from "@/lib/types";
import api from "@/lib/api";

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1 } }),
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [neighborhood, setNeighborhood] = useState<NeighborhoodStat[]>([]);
  const [categories, setCategories] = useState<CategoryStat[]>([]);
  const [monthly, setMonthly] = useState<MonthlyStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/dashboard/stats"),
      api.get("/dashboard/by-neighborhood"),
      api.get("/dashboard/by-category"),
      api.get("/dashboard/monthly"),
    ]).then(([s, n, c, m]) => {
      setStats(s.data);
      setNeighborhood(n.data);
      setCategories(c.data);
      setMonthly(m.data);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = stats
    ? [
        { label: "Total de Denúncias", value: stats.total, color: "text-foreground", bg: "bg-primary/10" },
        { label: "Pendentes", value: stats.pending, color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-900/20" },
        { label: "Em Análise", value: stats.inAnalysis, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
        { label: "Resolvidas", value: stats.resolved, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
        { label: "Rejeitadas", value: stats.rejected, color: "text-red-600", bg: "bg-red-50 dark:bg-red-900/20" },
      ]
    : [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-3xl font-bold mb-8"
      >
        📊 Dashboard Público
      </motion.h1>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {statCards.map((card, i) => (
            <motion.div key={card.label} custom={i} initial="hidden" animate="visible" variants={CARD_VARIANTS}>
              <Card className={card.bg}>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">{card.label}</p>
                  <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Monthly Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Denúncias por Mês</CardTitle></CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-56" /> : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Denúncias" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Categories Pie */}
        <Card>
          <CardHeader><CardTitle className="text-base">Por Categoria</CardTitle></CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-56" /> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={(props) => `${props.name} ${((props.percent ?? 0) * 100).toFixed(0)}%`}
                    fill="hsl(var(--primary))"
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Neighborhood Ranking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Top 10 Bairros com Mais Denúncias</CardTitle></CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-64" /> : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={neighborhood} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="neighborhood" type="category" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Denúncias" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Ranking de Bairros</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8" />)}</div>
            ) : (
              <div className="space-y-3">
                {neighborhood.map((n, i) => (
                  <div key={n.neighborhood} className="flex items-center gap-3">
                    <span className="text-sm font-bold text-muted-foreground w-5">#{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{n.neighborhood}</span>
                        <span className="text-muted-foreground">{n.count} ({n.percentage}%)</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${n.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
