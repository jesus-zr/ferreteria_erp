import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertsModule } from '../alerts/alerts.module';
import { AuthModule } from '../auth/auth.module';
import { MovimientoInventario } from '../inventory/entities/movimiento-inventario.entity';
import { Producto } from '../products/entities/producto.entity';
import { Usuario } from '../users/entities/usuario.entity';
import { DetalleSalida } from './entities/detalle-salida.entity';
import { Salida } from './entities/salida.entity';
import { OutputsController } from './outputs.controller';
import { OutputsService } from './outputs.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Salida,
      DetalleSalida,
      MovimientoInventario,
      Producto,
      Usuario,
    ]),
    AuthModule,
    AlertsModule,
  ],
  controllers: [OutputsController],
  providers: [OutputsService],
  exports: [OutputsService],
})
export class OutputsModule {}
