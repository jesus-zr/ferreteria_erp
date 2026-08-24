import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolUsuario } from '../users/entities/usuario.entity';
import { MovementQueryDto } from './dto/movement-query.dto';
import { MovimientoInventario } from './entities/movimiento-inventario.entity';
import { MovementList } from './interfaces/movement-list.interface';
import { InventoryService } from './inventory.service';

@Controller('movimientos-inventario')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN, RolUsuario.VENTAS)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll(@Query() query: MovementQueryDto): Promise<MovementList> {
    return this.inventoryService.findAll(query);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MovimientoInventario> {
    return this.inventoryService.findOne(id);
  }
}
