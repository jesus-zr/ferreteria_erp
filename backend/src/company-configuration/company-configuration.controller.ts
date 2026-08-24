import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolUsuario } from '../users/entities/usuario.entity';
import { CompanyConfigurationService } from './company-configuration.service';
import { UpdateCompanyConfigurationDto } from './dto/update-company-configuration.dto';
import { Configuracion } from './entities/configuracion.entity';

@Controller('configuracion')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN, RolUsuario.VENTAS)
export class CompanyConfigurationController {
  constructor(
    private readonly configurationService: CompanyConfigurationService,
  ) {}

  @Get()
  get(): Promise<Configuracion | null> {
    return this.configurationService.get();
  }

  @Patch()
  @Roles(RolUsuario.ADMINISTRADOR)
  update(@Body() dto: UpdateCompanyConfigurationDto): Promise<Configuracion> {
    return this.configurationService.update(dto);
  }
}
