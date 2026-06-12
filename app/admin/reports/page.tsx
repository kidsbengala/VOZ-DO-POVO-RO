"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Eye, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Report, ReportStatus } from "@/lib/types";
import { cn, timeAgo, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import api from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "Todos os status" },
  { value: "PENDENTE", label: "Pendente" },
  { value: "EM_ANALISE", label: "Em Análise" },
  { value: "APROVADO", label: "Aprovado" },
  { value: "REJEITADO", label: "Rejeitado" },
  { value: "RESOLVIDO", label: "Resolvido" },
];

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [statusDialog, setStatusDialog] = useState<{ open: boolean; report?: Report; newStatus?: ReportStatus }>({ open: false });
  const [statusComment, setStatusComment] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; reportId?: string }>({ open: false });

  useEffect(() => { fetchReports(); }, [page, statusFilter]);

  async function fetchReports() {
    setLoading(true);
    try {
      const params: any = { page, limit: 15 };
      if (statusFilter !== "all") params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await api.get("/reports/admin", { params });
      setReports(data.reports);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange() {
    if (!statusDialog.report || !statusDialog.newStatus) return;
    try {
      await api.patch(`/reports/${statusDialog.report.id}/status`, {
        status: statusDialog.newStatus,
        comment: statusComment,
      });
      toast.success("Status atualizado!");
      setStatusDialog({ open: false });
      setStatusComment("");
      fetchReports();
    } catch {
      toast.error("Erro ao atualizar status");
    }
  }

  async function handleDelete() {
    if (!deleteDialog.reportId) return;
    try {
      await api.delete(`/reports/${deleteDialog.reportId}`);
      toast.success("Denúncia removida!");
      setDeleteDialog({ open: false });
      fetchReports();
    } catch {
      toast.error("Erro ao remover denúncia");
    }
  }

  function quickStatus(report: Report, status: ReportStatus) {
    setStatusDialog({ open: true, report, newStatus: status });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Denúncias</h1>
        <Badge variant="secondary">{total} total</Badge>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchReports()}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v ?? "all"); setPage(1); }}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={() => { setPage(1); fetchReports(); }} variant="outline">Buscar</Button>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Denúncia</TableHead>
              <TableHead>Bairro</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : reports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  Nenhuma denúncia encontrada
                </TableCell>
              </TableRow>
            ) : (
              reports.map((report, i) => (
                <motion.tr
                  key={report.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b last:border-0"
                >
                  <TableCell className="font-medium max-w-48 truncate">{report.title}</TableCell>
                  <TableCell className="text-sm">{report.neighborhood}</TableCell>
                  <TableCell>
                    <span className="text-sm">{report.category?.icon} {report.category?.name}</span>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("text-xs", STATUS_COLORS[report.status])}>
                      {STATUS_LABELS[report.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{timeAgo(report.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/reports/${report.id}`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      {report.status === "PENDENTE" && (
                        <>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600"
                            onClick={() => quickStatus(report, "APROVADO")}>
                            <Check className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600"
                            onClick={() => quickStatus(report, "REJEITADO")}>
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                      {report.status === "APROVADO" && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-purple-600"
                          onClick={() => quickStatus(report, "RESOLVIDO")}>
                          <Check className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"
                        onClick={() => setDeleteDialog({ open: true, reportId: report.id })}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">Página {page} de {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Status Dialog */}
      <Dialog open={statusDialog.open} onOpenChange={(o) => setStatusDialog({ open: o })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Alterar Status</DialogTitle>
            <DialogDescription>
              Alterar para: <strong>{statusDialog.newStatus && STATUS_LABELS[statusDialog.newStatus]}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm">Comentário (opcional)</label>
            <Textarea
              placeholder="Motivo da alteração..."
              value={statusComment}
              onChange={(e) => setStatusComment(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialog({ open: false })}>Cancelar</Button>
            <Button onClick={handleStatusChange}>Confirmar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(o) => setDeleteDialog({ open: o })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false })}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
