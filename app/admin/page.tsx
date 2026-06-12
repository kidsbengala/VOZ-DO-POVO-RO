"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardStats, NeighborhoodStat, CategoryStat, MonthlyStat } from "@/lib/types";
import api from "@/lib/api";

export default function AdminDashboardPage() {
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
        { label: "Total", value: stats.total, emoji: "📋" },
        { label: "Pendentes", value: stats.pending, emoji: "⏳" },
        { label: "Em Análise", value: stats.inAnalysis, emoji: "🔍" },
        { label: "Aprovadas", value: stats.approved, emoji: "✅" },
        { label: "Resolvidas", value: stats.resolved, emoji: "🎉" },
        { label: "Rejeitadas", value: stats.rejected, emoji: "❌" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map((c, i) => (
            <motion.div key={c.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl mb-1">{c.emoji}</p>
                  <p className="text-2xl font-bold">{c.value}</p>
                  <p className="text-xs text-muted-foreground">{c.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Evolução Mensal</CardTitle></CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-52" /> : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Por Categoria</CardTitle></CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-52" /> : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label={(props) => `${((props.percent ?? 0) * 100).toFixed(0)}%`}
                    fill="hsl(var(--primary))"
                  />
                  <Tooltip formatter={(v, n) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Top 10 Bairros</CardTitle></CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-64" /> : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={neighborhood} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="neighborhood" type="category" tick={{ fontSize: 11 }} width={120} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
