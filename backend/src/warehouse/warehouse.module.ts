import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Ubicacion } from './entities/ubicacion.entity';
import { ZonaAlmacen } from './entities/zona-almacen.entity';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';
import { ZonesController } from './zones.controller';
import { ZonesService } from './zones.service';

@Module({
  imports: [TypeOrmModule.forFeature([ZonaAlmacen, Ubicacion]), AuthModule],
  controllers: [ZonesController, LocationsController],
  providers: [ZonesService, LocationsService],
  exports: [ZonesService, LocationsService],
})
export class WarehouseModule {}
