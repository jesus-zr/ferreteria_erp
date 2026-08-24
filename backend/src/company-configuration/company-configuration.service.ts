import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UpdateCompanyConfigurationDto } from './dto/update-company-configuration.dto';
import { Configuracion } from './entities/configuracion.entity';

const CONFIGURATION_LOCK_ID = 9_724_031;

@Injectable()
export class CompanyConfigurationService {
  constructor(
    @InjectRepository(Configuracion)
    private readonly configurationRepository: Repository<Configuracion>,
    private readonly dataSource: DataSource,
  ) {}

  get(): Promise<Configuracion | null> {
    return this.configurationRepository.findOne({
      where: {},
      order: { idConfiguracion: 'ASC' },
    });
  }

  async update(dto: UpdateCompanyConfigurationDto): Promise<Configuracion> {
    if (Object.values(dto).every((value) => value === undefined)) {
      throw new BadRequestException(
        'Debe proporcionar al menos un campo para actualizar',
      );
    }
    if (dto.zonaHoraria) {
      this.validateTimeZone(dto.zonaHoraria);
    }

    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1)', [
        CONFIGURATION_LOCK_ID,
      ]);
      const repository = manager.getRepository(Configuracion);
      let configuration = await repository.findOne({
        where: {},
        order: { idConfiguracion: 'ASC' },
      });

      if (!configuration) {
        configuration = repository.create({
          nombreEmpresa: null,
          ruc: null,
          moneda: null,
          zonaHoraria: null,
          direccion: null,
          telefono: null,
          correo: null,
        });
      }

      this.assignChanges(configuration, dto);
      return repository.save(configuration);
    });
  }

  private assignChanges(
    configuration: Configuracion,
    dto: UpdateCompanyConfigurationDto,
  ): void {
    if (dto.nombreEmpresa !== undefined) {
      configuration.nombreEmpresa = dto.nombreEmpresa || null;
    }
    if (dto.ruc !== undefined) {
      configuration.ruc = dto.ruc || null;
    }
    if (dto.moneda !== undefined) {
      configuration.moneda = dto.moneda || null;
    }
    if (dto.zonaHoraria !== undefined) {
      configuration.zonaHoraria = dto.zonaHoraria || null;
    }
    if (dto.direccion !== undefined) {
      configuration.direccion = dto.direccion || null;
    }
    if (dto.telefono !== undefined) {
      configuration.telefono = dto.telefono || null;
    }
    if (dto.correo !== undefined) {
      configuration.correo = dto.correo || null;
    }
  }

  private validateTimeZone(timeZone: string): void {
    try {
      new Intl.DateTimeFormat('es-PE', { timeZone }).format();
    } catch {
      throw new BadRequestException(
        'La zona horaria no es válida; use un identificador como America/Lima',
      );
    }
  }
}
