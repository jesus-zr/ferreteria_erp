import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hasPostgresErrorCode } from '../common/database/postgres-error.util';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { SupplierQueryDto } from './dto/supplier-query.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { Proveedor } from './entities/proveedor.entity';
import { SupplierList } from './interfaces/supplier-list.interface';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Proveedor)
    private readonly suppliersRepository: Repository<Proveedor>,
  ) {}

  async create(createSupplierDto: CreateSupplierDto): Promise<Proveedor> {
    if (createSupplierDto.ruc) {
      await this.ensureUniqueRuc(createSupplierDto.ruc);
    }

    const proveedor = this.suppliersRepository.create({
      razonSocial: createSupplierDto.razonSocial,
      ruc: createSupplierDto.ruc || null,
      telefono: createSupplierDto.telefono || null,
      direccion: createSupplierDto.direccion || null,
      correo: createSupplierDto.correo || null,
    });
    return this.suppliersRepository.save(proveedor);
  }

  async findAll(query: SupplierQueryDto): Promise<SupplierList> {
    const builder = this.suppliersRepository
      .createQueryBuilder('proveedor')
      .orderBy('proveedor.razon_social', 'ASC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.buscar) {
      builder.where(
        '(proveedor.razon_social ILIKE :buscar OR proveedor.ruc ILIKE :buscar OR proveedor.correo ILIKE :buscar)',
        { buscar: `%${query.buscar}%` },
      );
    }

    const [items, total] = await builder.getManyAndCount();
    return {
      items,
      total,
      pagina: query.pagina,
      limite: query.limite,
      totalPaginas: Math.ceil(total / query.limite),
    };
  }

  async findOne(idProveedor: number): Promise<Proveedor> {
    const proveedor = await this.suppliersRepository.findOneBy({ idProveedor });

    if (!proveedor) {
      throw new NotFoundException(
        `No se encontró el proveedor con ID ${idProveedor}`,
      );
    }

    return proveedor;
  }

  async update(
    idProveedor: number,
    updateSupplierDto: UpdateSupplierDto,
  ): Promise<Proveedor> {
    const proveedor = await this.findOne(idProveedor);

    if (updateSupplierDto.ruc) {
      await this.ensureUniqueRuc(updateSupplierDto.ruc, idProveedor);
    }

    if (updateSupplierDto.razonSocial !== undefined) {
      proveedor.razonSocial = updateSupplierDto.razonSocial;
    }
    if (updateSupplierDto.ruc !== undefined) {
      proveedor.ruc = updateSupplierDto.ruc || null;
    }
    if (updateSupplierDto.telefono !== undefined) {
      proveedor.telefono = updateSupplierDto.telefono || null;
    }
    if (updateSupplierDto.direccion !== undefined) {
      proveedor.direccion = updateSupplierDto.direccion || null;
    }
    if (updateSupplierDto.correo !== undefined) {
      proveedor.correo = updateSupplierDto.correo || null;
    }

    return this.suppliersRepository.save(proveedor);
  }

  async remove(idProveedor: number): Promise<void> {
    const proveedor = await this.findOne(idProveedor);

    try {
      await this.suppliersRepository.remove(proveedor);
    } catch (error) {
      if (hasPostgresErrorCode(error, '23503')) {
        throw new ConflictException(
          'No se puede eliminar el proveedor porque tiene entradas asociadas',
        );
      }
      throw error;
    }
  }

  private async ensureUniqueRuc(
    ruc: string,
    excludedId?: number,
  ): Promise<void> {
    const query = this.suppliersRepository
      .createQueryBuilder('proveedor')
      .where('proveedor.ruc = :ruc', { ruc });

    if (excludedId !== undefined) {
      query.andWhere('proveedor.id_proveedor <> :excludedId', { excludedId });
    }

    if (await query.getExists()) {
      throw new ConflictException('Ya existe un proveedor con ese RUC');
    }
  }
}
