import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertsModule } from '../alerts/alerts.module';
import { AuthModule } from '../auth/auth.module';
import { MovimientoInventario } from '../inventory/entities/movimiento-inventario.entity';
import { Producto } from '../products/entities/producto.entity';
import { Proveedor } from '../suppliers/entities/proveedor.entity';
import { Usuario } from '../users/entities/usuario.entity';
import { DetalleEntrada } from './entities/detalle-entrada.entity';
import { Entrada } from './entities/entrada.entity';
import { EntriesController } from './entries.controller';
import { EntriesService } from './entries.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Entrada,
      DetalleEntrada,
      MovimientoInventario,
      Producto,
      Proveedor,
      Usuario,
    ]),
    AuthModule,
    AlertsModule,
  ],
  controllers: [EntriesController],
  providers: [EntriesService],
  exports: [EntriesService],
})
export class EntriesModule {}
