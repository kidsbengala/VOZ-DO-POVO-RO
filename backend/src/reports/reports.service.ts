import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReportStatus, UserRole } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  private readonly publicInclude = {
    category: true,
    attachments: { where: { deletedAt: null } },
    _count: { select: { comments: true, supports: true } },
  };

  async findAll(query: {
    page?: number;
    limit?: number;
    neighborhood?: string;
    categoryId?: string;
    status?: ReportStatus;
    search?: string;
    orderBy?: 'recent' | 'supported' | 'commented';
  }) {
    const { page = 1, limit = 12, neighborhood, categoryId, status, search, orderBy = 'recent' } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      status: ReportStatus.APROVADO,
      deletedAt: null,
    };
    if (neighborhood) where.neighborhood = { contains: neighborhood, mode: 'insensitive' };
    if (categoryId) where.categoryId = categoryId;
    if (search) where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];

    const orderByClause =
      orderBy === 'supported' ? { supports: { _count: 'desc' } } :
      orderBy === 'commented' ? { comments: { _count: 'desc' } } :
      { createdAt: 'desc' };

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        include: this.publicInclude,
        skip,
        take: +limit,
        orderBy: orderByClause as any,
      }),
      this.prisma.report.count({ where }),
    ]);

    return { reports, total, page: +page, limit: +limit, totalPages: Math.ceil(total / limit) };
  }

  async findAllAdmin(query: any) {
    const { page = 1, limit = 20, status, neighborhood, categoryId, search } = query;
    const skip = (page - 1) * limit;
    const where: any = { deletedAt: null };
    if (status) where.status = status;
    if (neighborhood) where.neighborhood = { contains: neighborhood, mode: 'insensitive' };
    if (categoryId) where.categoryId = categoryId;
    if (search) where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        include: { ...this.publicInclude, user: { select: { id: true, name: true, email: true } } },
        skip,
        take: +limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.count({ where }),
    ]);

    return { reports, total, page: +page, limit: +limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string, userId?: string, role?: string) {
    const report = await this.prisma.report.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: true,
        attachments: { where: { deletedAt: null } },
        comments: {
          where: { deletedAt: null },
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
        user: { select: { id: true, name: true, avatar: true } },
        _count: { select: { supports: true, comments: true } },
      },
    });

    if (!report) throw new NotFoundException('Denúncia não encontrada');
    if (report.status !== ReportStatus.APROVADO && report.status !== ReportStatus.RESOLVIDO) {
      if (role !== UserRole.ADMIN && report.userId !== userId) {
        throw new ForbiddenException('Acesso negado');
      }
    }

    const userSupported = userId
      ? !!(await this.prisma.support.findUnique({ where: { userId_reportId: { userId, reportId: id } } }))
      : false;

    return { ...report, userSupported };
  }

  async create(userId: string, dto: any) {
    const { categoryId, title, description, neighborhood, address, latitude, longitude, isAnonymous, attachments } = dto;

    const report = await this.prisma.report.create({
      data: {
        title,
        description,
        neighborhood,
        address,
        latitude: latitude ? +latitude : undefined,
        longitude: longitude ? +longitude : undefined,
        isAnonymous: isAnonymous || false,
        userId,
        categoryId,
        attachments: {
          create: attachments?.map((a: any, i: number) => ({
            url: a.url,
            publicId: a.publicId,
            isMain: i === 0,
          })) || [],
        },
        statusHistory: {
          create: { newStatus: ReportStatus.PENDENTE, changedBy: userId },
        },
      },
      include: this.publicInclude,
    });

    return report;
  }

  async updateStatus(id: string, status: ReportStatus, adminId: string, comment?: string) {
    const report = await this.prisma.report.findFirst({ where: { id, deletedAt: null } });
    if (!report) throw new NotFoundException();

    return this.prisma.$transaction([
      this.prisma.report.update({ where: { id }, data: { status } }),
      this.prisma.statusHistory.create({
        data: { reportId: id, oldStatus: report.status, newStatus: status, comment, changedBy: adminId },
      }),
    ]);
  }

  async update(id: string, dto: any, userId: string, role: string) {
    const report = await this.prisma.report.findFirst({ where: { id, deletedAt: null } });
    if (!report) throw new NotFoundException();
    if (role !== UserRole.ADMIN && report.userId !== userId) throw new ForbiddenException();

    return this.prisma.report.update({
      where: { id },
      data: dto,
      include: this.publicInclude,
    });
  }

  async remove(id: string, userId: string, role: string) {
    const report = await this.prisma.report.findFirst({ where: { id, deletedAt: null } });
    if (!report) throw new NotFoundException();
    if (role !== UserRole.ADMIN && report.userId !== userId) throw new ForbiddenException();
    return this.prisma.report.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async getNeighborhoods() {
    const results = await this.prisma.report.findMany({
      where: { deletedAt: null },
      select: { neighborhood: true },
      distinct: ['neighborhood'],
      orderBy: { neighborhood: 'asc' },
    });
    return results.map((r) => r.neighborhood);
  }
}
