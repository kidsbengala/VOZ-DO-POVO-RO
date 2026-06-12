import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Public()
  @Get('stats')
  getStats() {
    return this.dashboardService.getStats();
  }

  @Public()
  @Get('by-neighborhood')
  getByNeighborhood() {
    return this.dashboardService.getByNeighborhood();
  }

  @Public()
  @Get('by-category')
  getByCategory() {
    return this.dashboardService.getByCategory();
  }

  @Public()
  @Get('monthly')
  getMonthly() {
    return this.dashboardService.getMonthly();
  }

  @Public()
  @Get('ranking')
  getRanking() {
    return this.dashboardService.getRanking();
  }
}
