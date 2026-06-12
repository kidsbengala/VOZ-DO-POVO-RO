import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupportsService {
  constructor(private prisma: PrismaService) {}

  async toggle(userId: string, reportId: string) {
    const report = await this.prisma.report.findFirst({ where: { id: reportId, deletedAt: null } });
    if (!report) throw new NotFoundException('Denúncia não encontrada');

    const existing = await this.prisma.support.findUnique({
      where: { userId_reportId: { userId, reportId } },
    });

    if (existing) {
      await this.prisma.support.delete({ where: { userId_reportId: { userId, reportId } } });
      const count = await this.prisma.support.count({ where: { reportId } });
      return { supported: false, count };
    } else {
      await this.prisma.support.create({ data: { userId, reportId } });
      const count = await this.prisma.support.count({ where: { reportId } });
      return { supported: true, count };
    }
  }

  async getCount(reportId: string) {
    return this.prisma.support.count({ where: { reportId } });
  }
}
