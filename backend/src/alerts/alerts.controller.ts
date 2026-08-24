import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolUsuario } from '../users/entities/usuario.entity';
import { AlertsService } from './alerts.service';
import { AlertQueryDto } from './dto/alert-query.dto';
import { AlertaStock } from './entities/alerta-stock.entity';
import { AlertList } from './interfaces/alert-list.interface';

@Controller('alertas-stock')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN, RolUsuario.VENTAS)
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  findAll(@Query() query: AlertQueryDto): Promise<AlertList> {
    return this.alertsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<AlertaStock> {
    return this.alertsService.findOne(id);
  }

  @Patch(':id/atender')
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
  attend(@Param('id', ParseIntPipe) id: number): Promise<AlertaStock> {
    return this.alertsService.attend(id);
  }
}
