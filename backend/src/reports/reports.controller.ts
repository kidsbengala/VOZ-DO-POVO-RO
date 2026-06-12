import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Public()
  @Get()
  findAll(@Query() query: any) {
    return this.reportsService.findAll(query);
  }

  @ApiBearerAuth()
  @Get('admin')
  @Roles(UserRole.ADMIN)
  findAllAdmin(@Query() query: any) {
    return this.reportsService.findAllAdmin(query);
  }

  @Public()
  @Get('neighborhoods')
  getNeighborhoods() {
    return this.reportsService.getNeighborhoods();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.reportsService.findOne(id, user?.sub, user?.role);
  }

  @ApiBearerAuth()
  @Post()
  create(@CurrentUser('sub') userId: string, @Body() body: any) {
    return this.reportsService.create(userId, body);
  }

  @ApiBearerAuth()
  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: any; comment?: string },
    @CurrentUser('sub') adminId: string,
  ) {
    return this.reportsService.updateStatus(id, body.status, adminId, body.comment);
  }

  @ApiBearerAuth()
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @CurrentUser() user: any) {
    return this.reportsService.update(id, body, user.sub, user.role);
  }

  @ApiBearerAuth()
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.reportsService.remove(id, user.sub, user.role);
  }
}
