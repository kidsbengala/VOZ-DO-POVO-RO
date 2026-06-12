import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReportStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [total, resolved, pending, rejected, inAnalysis] = await Promise.all([
      this.prisma.report.count({ where: { deletedAt: null } }),
      this.prisma.report.count({ where: { deletedAt: null, status: ReportStatus.RESOLVIDO } }),
      this.prisma.report.count({ where: { deletedAt: null, status: ReportStatus.PENDENTE } }),
      this.prisma.report.count({ where: { deletedAt: null, status: ReportStatus.REJEITADO } }),
      this.prisma.report.count({ where: { deletedAt: null, status: ReportStatus.EM_ANALISE } }),
    ]);
    return { total, resolved, pending, rejected, inAnalysis, approved: total - pending - rejected - inAnalysis };
  }

  async getByNeighborhood() {
    const results = await this.prisma.report.groupBy({
      by: ['neighborhood'],
      where: { deletedAt: null },
      _count: { _all: true },
      orderBy: { _count: { neighborhood: 'desc' } },
      take: 10,
    });
    const total = results.reduce((sum, r) => sum + r._count._all, 0);
    return results.map((r) => ({
      neighborhood: r.neighborhood,
      count: r._count._all,
      percentage: total > 0 ? ((r._count._all / total) * 100).toFixed(1) : '0',
    }));
  }

  async getByCategory() {
    const results = await this.prisma.report.groupBy({
      by: ['categoryId'],
      where: { deletedAt: null },
      _count: { _all: true },
      orderBy: { _count: { categoryId: 'desc' } },
    });
    const categories = await this.prisma.category.findMany({ where: { deletedAt: null } });
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));
    return results.map((r) => ({
      category: catMap[r.categoryId]?.name || 'Desconhecida',
      categoryId: r.categoryId,
      color: catMap[r.categoryId]?.color,
      count: r._count._all,
    }));
  }

  async getMonthly() {
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextDate = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const count = await this.prisma.report.count({
        where: { deletedAt: null, createdAt: { gte: date, lt: nextDate } },
      });
      months.push({
        month: date.toLocaleString('pt-BR', { month: 'short', year: '2-digit' }),
        count,
      });
    }
    return months;
  }

  async getRanking() {
    return this.getByNeighborhood();
  }
}
