import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async findByReport(reportId: string) {
    return this.prisma.comment.findMany({
      where: { reportId, deletedAt: null },
      include: { user: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, reportId: string, content: string) {
    if (!content?.trim()) throw new BadRequestException('Comentário não pode ser vazio');
    const report = await this.prisma.report.findFirst({ where: { id: reportId, deletedAt: null } });
    if (!report) throw new NotFoundException('Denúncia não encontrada');
    return this.prisma.comment.create({
      data: { userId, reportId, content: content.trim() },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
  }

  async remove(id: string, userId: string, role: string) {
    const comment = await this.prisma.comment.findFirst({ where: { id, deletedAt: null } });
    if (!comment) throw new NotFoundException();
    if (role !== UserRole.ADMIN && comment.userId !== userId) throw new ForbiddenException();
    return this.prisma.comment.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
