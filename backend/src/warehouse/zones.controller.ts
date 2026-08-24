import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolUsuario } from '../users/entities/usuario.entity';
import { CreateZoneDto } from './dto/create-zone.dto';
import { UpdateZoneDto } from './dto/update-zone.dto';
import { ZoneQueryDto } from './dto/zone-query.dto';
import { ZonaAlmacen } from './entities/zona-almacen.entity';
import { ZonesService } from './zones.service';

@Controller('zonas-almacen')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Post()
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
  create(@Body() createZoneDto: CreateZoneDto): Promise<ZonaAlmacen> {
    return this.zonesService.create(createZoneDto);
  }

  @Get()
  findAll(@Query() query: ZoneQueryDto): Promise<ZonaAlmacen[]> {
    return this.zonesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ZonaAlmacen> {
    return this.zonesService.findOne(id);
  }

  @Patch(':id')
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateZoneDto: UpdateZoneDto,
  ): Promise<ZonaAlmacen> {
    return this.zonesService.update(id, updateZoneDto);
  }

  @Delete(':id')
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.zonesService.remove(id);
  }
}
