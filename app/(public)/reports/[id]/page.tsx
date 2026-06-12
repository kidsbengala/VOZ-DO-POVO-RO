"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, ThumbsUp, MessageCircle, Clock, Share2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Report, Comment } from "@/lib/types";
import { cn, timeAgo, formatDate, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/api";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const ReportMap = dynamic(() => import("@/components/reports/report-map"), { ssr: false });

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [supportLoading, setSupportLoading] = useState(false);

  useEffect(() => { loadReport(); }, [id]);

  async function loadReport() {
    try {
      const { data } = await api.get(`/reports/${id}`);
      setReport(data);
    } catch {
      toast.error("Denúncia não encontrada");
    } finally {
      setLoading(false);
    }
  }

  async function handleSupport() {
    if (!user) { toast.error("Faça login para apoiar"); return; }
    setSupportLoading(true);
    try {
      await api.post(`/supports/report/${id}`);
      await loadReport();
    } finally {
      setSupportLoading(false);
    }
  }

  async function handleComment() {
    if (!user) { toast.error("Faça login para comentar"); return; }
    if (!comment.trim()) return;
    setSubmittingComment(true);
    try {
      await api.post(`/comments/report/${id}`, { content: comment });
      setComment("");
      await loadReport();
      toast.success("Comentário adicionado!");
    } finally {
      setSubmittingComment(false);
    }
  }

  function handleShare() {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copiado!");
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-80 w-full rounded-xl mb-6" />
        <Skeleton className="h-8 w-2/3 mb-3" />
        <Skeleton className="h-4 w-1/3 mb-6" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!report) return <div className="text-center py-20">Denúncia não encontrada</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Image Gallery */}
        {report.attachments && report.attachments.length > 0 && (
          <div className="mb-6">
            <div className="relative h-80 sm:h-96 rounded-xl overflow-hidden bg-muted mb-2">
              <Image
                src={report.attachments[mainImage]?.url}
                alt={report.title}
                fill
                className="object-cover"
              />
              <div className="absolute top-4 left-4">
                <Badge className={cn(STATUS_COLORS[report.status])}>
                  {STATUS_LABELS[report.status]}
                </Badge>
              </div>
            </div>
            {report.attachments.length > 1 && (
              <div className="flex gap-2">
                {report.attachments.map((att, i) => (
                  <button
                    key={att.id}
                    onClick={() => setMainImage(i)}
                    className={cn(
                      "relative h-16 w-16 rounded-lg overflow-hidden border-2 flex-shrink-0",
                      mainImage === i ? "border-primary" : "border-transparent"
                    )}
                  >
                    <Image src={att.url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="text-2xl font-bold">{report.title}</h1>
                <Button variant="ghost" size="icon" onClick={handleShare}>
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {report.neighborhood}
                </span>
                {report.address && <span>· {report.address}</span>}
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {timeAgo(report.createdAt)}
                </span>
                {report.category && (
                  <Badge variant="secondary">{report.category.icon} {report.category.name}</Badge>
                )}
              </div>

              <p className="text-foreground leading-relaxed">{report.description}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 py-3 border-y">
              <Button
                variant={report.userSupported ? "default" : "outline"}
                size="sm"
                onClick={handleSupport}
                disabled={supportLoading}
                className="gap-2"
              >
                {supportLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ThumbsUp className="w-4 h-4" />}
                {report._count?.supports ?? 0} Apoios
              </Button>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <MessageCircle className="w-4 h-4" />
                {report._count?.comments ?? 0} comentários
              </span>
            </div>

            {/* Map */}
            {report.latitude && report.longitude && (
              <Card>
                <CardHeader><CardTitle className="text-sm">Localização</CardTitle></CardHeader>
                <CardContent className="p-0 rounded-b-lg overflow-hidden h-48">
                  <ReportMap lat={report.latitude} lng={report.longitude} title={report.title} />
                </CardContent>
              </Card>
            )}

            {/* Comments */}
            <div id="comments">
              <h3 className="font-semibold text-lg mb-4">Comentários</h3>

              {user && (
                <div className="flex gap-3 mb-6">
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Escreva um comentário..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={2}
                      className="mb-2"
                    />
                    <Button size="sm" onClick={handleComment} disabled={submittingComment || !comment.trim()}>
                      {submittingComment && <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />}
                      Comentar
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {report.comments?.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarImage src={c.user.avatar} />
                      <AvatarFallback>{c.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-muted/50 rounded-lg px-3 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{c.user.name}</span>
                        <span className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="text-sm">{c.content}</p>
                    </div>
                  </motion.div>
                ))}
                {report.comments?.length === 0 && (
                  <p className="text-muted-foreground text-sm text-center py-4">
                    Nenhum comentário ainda. Seja o primeiro!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Status History */}
            <Card>
              <CardHeader><CardTitle className="text-sm">Histórico de Status</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.statusHistory?.map((h) => (
                    <div key={h.id} className="flex gap-2">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1 flex-shrink-0" />
                        <div className="w-0.5 bg-border flex-1 mt-1" />
                      </div>
                      <div className="pb-3">
                        <Badge className={cn("text-xs", STATUS_COLORS[h.newStatus])}>
                          {STATUS_LABELS[h.newStatus]}
                        </Badge>
                        {h.comment && <p className="text-xs text-muted-foreground mt-1">{h.comment}</p>}
                        <p className="text-xs text-muted-foreground mt-0.5">{formatDate(h.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Author */}
            {!report.isAnonymous && report.user && (
              <Card>
                <CardHeader><CardTitle className="text-sm">Registrado por</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={report.user.avatar} />
                      <AvatarFallback>{report.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{report.user.name}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(report.createdAt)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
