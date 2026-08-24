import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { hasPostgresErrorCode } from '../common/database/postgres-error.util';
import { CreateZoneDto } from './dto/create-zone.dto';
import { UpdateZoneDto } from './dto/update-zone.dto';
import { ZoneQueryDto } from './dto/zone-query.dto';
import { ZonaAlmacen } from './entities/zona-almacen.entity';

@Injectable()
export class ZonesService {
  constructor(
    @InjectRepository(ZonaAlmacen)
    private readonly zonesRepository: Repository<ZonaAlmacen>,
  ) {}

  async create(createZoneDto: CreateZoneDto): Promise<ZonaAlmacen> {
    await this.ensureUniqueName(createZoneDto.nombre);
    const zona = this.zonesRepository.create({
      nombre: createZoneDto.nombre,
      descripcion: createZoneDto.descripcion || null,
    });
    return this.zonesRepository.save(zona);
  }

  findAll(query: ZoneQueryDto): Promise<ZonaAlmacen[]> {
    return this.zonesRepository.find({
      where: query.buscar ? { nombre: ILike(`%${query.buscar}%`) } : undefined,
      order: { nombre: 'ASC' },
    });
  }

  async findOne(idZona: number): Promise<ZonaAlmacen> {
    const zona = await this.zonesRepository.findOneBy({ idZona });

    if (!zona) {
      throw new NotFoundException(`No se encontró la zona con ID ${idZona}`);
    }

    return zona;
  }

  async update(
    idZona: number,
    updateZoneDto: UpdateZoneDto,
  ): Promise<ZonaAlmacen> {
    const zona = await this.findOne(idZona);

    if (updateZoneDto.nombre !== undefined) {
      await this.ensureUniqueName(updateZoneDto.nombre, idZona);
    }

    this.zonesRepository.merge(zona, {
      ...updateZoneDto,
      descripcion:
        updateZoneDto.descripcion === undefined
          ? zona.descripcion
          : updateZoneDto.descripcion || null,
    });
    return this.zonesRepository.save(zona);
  }

  async remove(idZona: number): Promise<void> {
    const zona = await this.findOne(idZona);

    try {
      await this.zonesRepository.remove(zona);
    } catch (error) {
      if (hasPostgresErrorCode(error, '23503')) {
        throw new ConflictException(
          'No se puede eliminar la zona porque tiene ubicaciones asociadas',
        );
      }
      throw error;
    }
  }

  private async ensureUniqueName(
    nombre: string,
    excludedId?: number,
  ): Promise<void> {
    const query = this.zonesRepository
      .createQueryBuilder('zona')
      .where('LOWER(zona.nombre) = LOWER(:nombre)', { nombre });

    if (excludedId !== undefined) {
      query.andWhere('zona.id_zona <> :excludedId', { excludedId });
    }

    if (await query.getExists()) {
      throw new ConflictException('Ya existe una zona con ese nombre');
    }
  }
}
