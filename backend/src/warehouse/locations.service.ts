import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hasPostgresErrorCode } from '../common/database/postgres-error.util';
import { CreateLocationDto } from './dto/create-location.dto';
import { LocationQueryDto } from './dto/location-query.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { Ubicacion } from './entities/ubicacion.entity';
import { ZonesService } from './zones.service';

@Injectable()
export class LocationsService {
  constructor(
    @InjectRepository(Ubicacion)
    private readonly locationsRepository: Repository<Ubicacion>,
    private readonly zonesService: ZonesService,
  ) {}

  async create(createLocationDto: CreateLocationDto): Promise<Ubicacion> {
    await this.zonesService.findOne(createLocationDto.idZona);
    const estante = createLocationDto.estante || null;
    const nivel = createLocationDto.nivel || null;
    await this.ensureUniqueLocation(createLocationDto.idZona, estante, nivel);

    const ubicacion = this.locationsRepository.create({
      idZona: createLocationDto.idZona,
      estante,
      nivel,
    });
    const savedLocation = await this.locationsRepository.save(ubicacion);
    return this.findOne(savedLocation.idUbicacion);
  }

  async findAll(query: LocationQueryDto): Promise<Ubicacion[]> {
    const builder = this.locationsRepository
      .createQueryBuilder('ubicacion')
      .leftJoinAndSelect('ubicacion.zona', 'zona')
      .orderBy('zona.nombre', 'ASC')
      .addOrderBy('ubicacion.estante', 'ASC')
      .addOrderBy('ubicacion.nivel', 'ASC');

    if (query.idZona !== undefined) {
      builder.andWhere('ubicacion.id_zona = :idZona', {
        idZona: query.idZona,
      });
    }

    if (query.buscar) {
      builder.andWhere(
        '(ubicacion.estante ILIKE :buscar OR ubicacion.nivel ILIKE :buscar OR zona.nombre ILIKE :buscar)',
        { buscar: `%${query.buscar}%` },
      );
    }

    return builder.getMany();
  }

  async findOne(idUbicacion: number): Promise<Ubicacion> {
    const ubicacion = await this.locationsRepository.findOne({
      where: { idUbicacion },
      relations: { zona: true },
    });

    if (!ubicacion) {
      throw new NotFoundException(
        `No se encontró la ubicación con ID ${idUbicacion}`,
      );
    }

    return ubicacion;
  }

  async update(
    idUbicacion: number,
    updateLocationDto: UpdateLocationDto,
  ): Promise<Ubicacion> {
    const ubicacion = await this.findOne(idUbicacion);
    const idZona = updateLocationDto.idZona ?? ubicacion.idZona;

    if (idZona === null) {
      throw new NotFoundException('La ubicación no tiene una zona válida');
    }

    await this.zonesService.findOne(idZona);
    const estante =
      updateLocationDto.estante === undefined
        ? ubicacion.estante
        : updateLocationDto.estante || null;
    const nivel =
      updateLocationDto.nivel === undefined
        ? ubicacion.nivel
        : updateLocationDto.nivel || null;
    await this.ensureUniqueLocation(idZona, estante, nivel, idUbicacion);

    this.locationsRepository.merge(ubicacion, { idZona, estante, nivel });
    await this.locationsRepository.save(ubicacion);
    return this.findOne(idUbicacion);
  }

  async remove(idUbicacion: number): Promise<void> {
    const ubicacion = await this.findOne(idUbicacion);

    try {
      await this.locationsRepository.remove(ubicacion);
    } catch (error) {
      if (hasPostgresErrorCode(error, '23503')) {
        throw new ConflictException(
          'No se puede eliminar la ubicación porque tiene productos asociados',
        );
      }
      throw error;
    }
  }

  private async ensureUniqueLocation(
    idZona: number,
    estante: string | null,
    nivel: string | null,
    excludedId?: number,
  ): Promise<void> {
    const query = this.locationsRepository
      .createQueryBuilder('ubicacion')
      .where('ubicacion.id_zona = :idZona', { idZona })
      .andWhere(
        "LOWER(COALESCE(ubicacion.estante, '')) = LOWER(COALESCE(:estante, ''))",
        { estante },
      )
      .andWhere(
        "LOWER(COALESCE(ubicacion.nivel, '')) = LOWER(COALESCE(:nivel, ''))",
        { nivel },
      );

    if (excludedId !== undefined) {
      query.andWhere('ubicacion.id_ubicacion <> :excludedId', { excludedId });
    }

    if (await query.getExists()) {
      throw new ConflictException(
        'Ya existe una ubicación con la misma zona, estante y nivel',
      );
    }
  }
}
