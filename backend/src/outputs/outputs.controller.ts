import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { RolUsuario } from '../users/entities/usuario.entity';
import { CreateOutputDto } from './dto/create-output.dto';
import { OutputQueryDto } from './dto/output-query.dto';
import { Salida } from './entities/salida.entity';
import { OutputList } from './interfaces/output-list.interface';
import { OutputsService } from './outputs.service';

@Controller('salidas')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN, RolUsuario.VENTAS)
export class OutputsController {
  constructor(private readonly outputsService: OutputsService) {}

  @Post()
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.VENTAS)
  create(
    @Body() dto: CreateOutputDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Salida> {
    return this.outputsService.create(dto, user.sub);
  }

  @Get()
  findAll(@Query() query: OutputQueryDto): Promise<OutputList> {
    return this.outputsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Salida> {
    return this.outputsService.findOne(id);
  }
}
