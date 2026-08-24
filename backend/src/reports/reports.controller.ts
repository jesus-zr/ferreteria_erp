import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolUsuario } from '../users/entities/usuario.entity';
import { ReportDateRangeDto } from './dto/report-date-range.dto';
import { TopProductsQueryDto } from './dto/top-products-query.dto';
import { DashboardReport } from './interfaces/dashboard-report.interface';
import {
  OperationsReport,
  TopSellingProduct,
} from './interfaces/operations-report.interface';
import { ReportsService } from './reports.service';

@Controller('reportes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN, RolUsuario.VENTAS)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboard(): Promise<DashboardReport> {
    return this.reportsService.getDashboard();
  }

  @Get('resumen-operaciones')
  @Roles(RolUsuario.ADMINISTRADOR)
  getOperationsSummary(
    @Query() query: ReportDateRangeDto,
  ): Promise<OperationsReport> {
    return this.reportsService.getOperationsSummary(query);
  }

  @Get('productos-mas-vendidos')
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.VENTAS)
  getTopSellingProducts(
    @Query() query: TopProductsQueryDto,
  ): Promise<TopSellingProduct[]> {
    return this.reportsService.getTopSellingProducts(query);
  }
}
