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
import { CreateEntryDto } from './dto/create-entry.dto';
import { EntryQueryDto } from './dto/entry-query.dto';
import { Entrada } from './entities/entrada.entity';
import { EntriesService } from './entries.service';
import { EntryList } from './interfaces/entry-list.interface';

@Controller('entradas')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Post()
  create(
    @Body() dto: CreateEntryDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Entrada> {
    return this.entriesService.create(dto, user.sub);
  }

  @Get()
  findAll(@Query() query: EntryQueryDto): Promise<EntryList> {
    return this.entriesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Entrada> {
    return this.entriesService.findOne(id);
  }
}
