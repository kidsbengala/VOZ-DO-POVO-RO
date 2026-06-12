"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { MessageCircle, ThumbsUp, MapPin, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Report } from "@/lib/types";
import { cn, timeAgo, STATUS_LABELS, STATUS_COLORS, getMainImage } from "@/lib/utils";
import { toast } from "sonner";

interface ReportCardProps {
  report: Report;
  onSupport?: (id: string) => void;
  index?: number;
}

export function ReportCard({ report, onSupport, index = 0 }: ReportCardProps) {
  const mainImage = getMainImage(report.attachments);

  function handleShare() {
    const url = `${window.location.origin}/reports/${report.id}`;
    navigator.clipboard.writeText(url).then(() => toast.success("Link copiado!"));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200 group">
        <Link href={`/reports/${report.id}`}>
          <div className="relative h-48 w-full overflow-hidden bg-muted">
            <Image
              src={mainImage}
              alt={report.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-2 left-2">
              <Badge className={cn("text-xs", STATUS_COLORS[report.status])}>
                {STATUS_LABELS[report.status]}
              </Badge>
            </div>
            {report.category && (
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="text-xs gap-1">
                  <span>{report.category.icon}</span>
                  {report.category.name}
                </Badge>
              </div>
            )}
          </div>
        </Link>

        <CardContent className="p-4">
          <Link href={`/reports/${report.id}`}>
            <h3 className="font-semibold text-base line-clamp-2 hover:text-primary transition-colors mb-1">
              {report.title}
            </h3>
          </Link>

          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
            <MapPin className="w-3 h-3" />
            <span>{report.neighborhood}</span>
            <span className="mx-1">·</span>
            <span>{timeAgo(report.createdAt)}</span>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {report.description}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => onSupport?.(report.id)}
                className={cn(
                  "flex items-center gap-1 text-sm transition-colors",
                  report.userSupported
                    ? "text-primary font-medium"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                <ThumbsUp className={cn("w-4 h-4", report.userSupported && "fill-primary")} />
                <span>{report._count?.supports ?? 0}</span>
              </button>

              <Link
                href={`/reports/${report.id}#comments`}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{report._count?.comments ?? 0}</span>
              </Link>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleShare}
            >
              <Share2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
